// Only the server resolves Agent Link identities, private bindings and organization skills.
import { PlatformError } from './account.js';

const validId = id => Number.isSafeInteger(id) && id > 0;
const fail = message => { throw new PlatformError(message, 422, 'SAYCRAFT_CONFIG'); };
const stale = () => { throw new PlatformError('SayCraft changed. Reload before continuing.', 409, 'SAYCRAFT_CHANGED'); };
const personal = row => row && !row.enterprise_id && row.is_my_agent !== false && row.name?.trim().toLowerCase() === 'saycraft';

async function findAgent(call) {
  const list = await call('/api/agents?keyword=saycraft');
  if (!Array.isArray(list?.items)) fail('Could not read your agents.');
  const matches = list.items.filter(personal);
  if (matches.length > 1 || list.total > list.items.length) fail('Please check for duplicate SayCraft agents in Agent Link.');
  if (!matches.length) return null;
  const id = matches[0].id;
  if (!validId(id)) stale();
  const agent = await call('/api/agents/' + id);
  if (agent?.id !== id || !personal(agent)) stale();
  return agent;
}

function attributes(type, agent) {
  const schema = type.attribute_schema;
  const fields = Array.isArray(schema) ? schema : schema?.fields || [];
  const values = { ...agent?.custom_attributes };
  let language;
  for (const field of fields) {
    const key = field.name;
    const options = (field.options || []).map(o => typeof o === 'object' ? o : { value: o, label: o });
    const matches = pattern => pattern.test(key + ' ' + field.label);
    if (matches(/language|语种|语言/i) && options.length) language = { key, options };
    if (values[key] != null && values[key] !== '') continue;
    if (matches(/wake|唤醒/i)) values[key] = 'saycraft';
    else if (field.default != null && field.default !== '') values[key] = field.default;
    else if (options.length) values[key] = options[0].value;
    else if (field.type === 'boolean') values[key] = false;
    else if (field.type === 'number') values[key] = matches(/volume|音量/i) ? Math.min(field.max ?? 50, 50) : field.min ?? 0;
    else if (field.required) fail('Agent Link has no default for ' + key + '.');
  }
  return { values, language };
}

function configuration(type, catalog, agent, changes) {
  const saved = agent?.instance_capabilities ?? agent?.capabilities ?? {};
  const capabilities = {};
  let providers, voices, voice;
  for (const [slot, permissions] of Object.entries(type.capabilities || {})) {
    const old = Array.isArray(saved[slot]) ? saved[slot][0] : saved[slot];
    const choices = [permissions].flat().flatMap(permission => {
      const source = catalog.slots?.[slot]?.providers?.find(p => p.provider_key === permission.provider_key);
      const models = source?.models?.filter(m => m.available) || [];
      return source && !source.error && models.length ? [{ key: source.provider_key, models }] : [];
    });
    const llm = slot === 'llm';
    const key = (llm && changes ? changes.provider : old?.provider_key) ?? choices[0]?.key;
    const provider = choices.find(p => p.key === key);
    if (!provider) fail('No available provider for ' + slot + '. Check Agent Link.');
    const modelId = (llm && changes ? changes.model : old?.model) ?? provider.models[0].id;
    const model = provider.models.find(m => m.id === modelId);
    if (!model) fail('Model unavailable. Reload to refresh the catalog.');
    capabilities[slot] = { ...(old?.provider_key === key ? old : {}), provider_key: key, model: model.id };
    if (llm) providers = choices.map(p => ({ key: p.key, models: p.models.map(({ id, label }) => ({ id, label })) }));
    if (slot === 'realtime_voice') {
      const setting = model.settings?.realtime_voice;
      voices = setting?.options?.map(({ id, label }) => ({ id, label })) || [];
      voice = changes?.voice ?? agent?.realtime_voice ?? setting?.default_value ?? voices[0]?.id;
      if (!voices.some(v => v.id === voice)) fail('No matching realtime voice. Check Agent Link.');
    }
  }
  if (!providers || !voices) fail('SayCraft needs an LLM and realtime voice.');
  const { values, language } = attributes(type, agent);
  if (language && changes) {
    const option = language.options.find(o => String(o.value) === changes.language);
    if (!option) fail('Language unavailable.');
    values[language.key] = option.value;
  }
  const skills = (agent?.skills || []).map(({ skill_id, version }) => ({ skill_id, version }));
  const available = Object.values(capabilities).flatMap(binding => catalog.skills?.[binding.provider_key]?.skills || []);
  const skill = available.find(s => s.available && [s.name, s.skill_id].some(name => /^saycraft[-_ ]pocketjs[-_ ]v30$/i.test(name)));
  if (skill && !skills.some(s => s.skill_id === skill.skill_id)) skills.push({ skill_id: skill.skill_id, version: skill.version });
  const selected = { provider: capabilities.llm.provider_key, model: capabilities.llm.model, voice,
    language: language ? String(values[language.key]) : '' };
  return {
    view: { providers, voices, languages: language?.options.map(o => ({ id: String(o.value), label: o.label || String(o.value) })) || [], selected },
    payload: { capabilities, skills, realtime_voice: voice, custom_attributes: values },
    skill
  };
}

export async function saycraft(call, input) {
  if (input.action === 'saycraft-unpair') {
    if (!validId(input.agentId) || !validId(input.deviceId) || input.confirm !== true) fail('Confirm the device to remove.');
    const owner = await findAgent(call);
    const device = owner?.devices?.find(row => row.id === input.deviceId);
    if (owner?.id !== input.agentId || !device || device.enterprise_id || device.is_my_device === false ||
        (device.device_name || 'Sugarat') !== input.name) stale();
    // Removing only the agent leaves the badge claimed and unable to obtain another code.
    await call('/api/devices/' + device.id, 'DELETE');
    return { removed: device.id };
  }
  const bind = input.action === 'saycraft-bind';
  const write = bind || input.action === 'saycraft-save';
  if (bind && (typeof input.code !== 'string' || !/^\d{6}$/.test(input.code))) fail('Enter the six digits on your badge.');
  const [types, agent] = await Promise.all([call('/api/agent-types'), findAgent(call)]);
  if (write && input.agentId !== (agent?.id ?? null)) stale();
  const type = agent ? types.find(t => t.id === agent.agent_type_id) : types.length === 1 ? types[0] : null;
  if (!validId(type?.id)) fail('No unique SayCraft agent type. Check Agent Link.');
  const catalog = await call('/api/agents/types/' + type.id + '/capability-catalog' + (agent ? '?agent_id=' + agent.id : ''));
  const config = configuration(type, catalog, agent, write ? input.settings : null);
  if (!write) return { ...config.view, agentId: agent?.id ?? null, devices: (agent?.devices || []).map(d => ({ id: d.id, name: d.device_name || 'Sugarat', online: d.online_status === 'online' })) };
  if (!config.skill) fail('The SayCraft PocketJS v30 skill is unavailable for this provider. Check Agent Link.');
  let id = agent?.id;
  if (agent) {
    const original = configuration(type, catalog, agent, null);
    if (!bind || JSON.stringify(original.view.selected) !== JSON.stringify(config.view.selected) ||
        !agent.skills?.some(s => s.skill_id === config.skill.skill_id)) {
      const { name, description, prompt, avatar_url } = agent;
      await call('/api/agents/' + id, 'PUT', { name, description, prompt, avatar_url, ...config.payload });
    }
  } else {
    const created = await call('/api/agents', 'POST', { agent_type_id: type.id, name: 'saycraft', ...config.payload });
    id = created?.id ?? (await findAgent(call))?.id;
    if (!validId(id)) stale();
  }
  if (bind) await call('/api/devices/bind-by-code', 'POST', { code: input.code, agent_id: id });
  return { agentId: id };
}
