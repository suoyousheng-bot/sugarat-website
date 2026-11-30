(() => {
  'use strict';

  const tag = 'sugar-time-dial';
  const hours = Array.from({length: 12}, (_, hour) =>
    '<i style="--hour-mark:' + (hour * 30) + 'deg"></i>'
  ).join('');
  const timeFormat = new Intl.DateTimeFormat(undefined, {hour: 'numeric', minute: '2-digit'});

  class SugarTimeDial extends HTMLElement {
    connectedCallback() {
      this.innerHTML = '<span class="sf-track" aria-hidden="true"></span>' +
        '<span class="sf-hours" aria-hidden="true">' + hours + '</span>' +
        '<span class="sf-hands" aria-hidden="true"><i class="sf-hour"></i><i class="sf-minute"></i><i class="sf-second"></i></span>';
      this.setAttribute('role', 'img');
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.motion.addEventListener('change', this);
      document.addEventListener('visibilitychange', this);
      this.draw();
    }

    disconnectedCallback() {
      clearTimeout(this.timer);
      document.removeEventListener('visibilitychange', this);
      this.motion.removeEventListener('change', this);
    }

    handleEvent() {
      this.draw();
    }

    draw() {
      clearTimeout(this.timer);
      if (document.hidden || !this.isConnected) return;
      const now = new Date();
      const second = this.motion.matches ? 0 : now.getSeconds();
      const minute = now.getMinutes() + second / 60;
      const hour = now.getHours() % 12 + minute / 60;
      this.style.setProperty('--hour', (hour * 30) + 'deg');
      this.style.setProperty('--minute', (minute * 6) + 'deg');
      this.style.setProperty('--second', (second * 6) + 'deg');
      const label = 'Analog clock showing local time ' + timeFormat.format(now);
      if (this.getAttribute('aria-label') !== label) this.setAttribute('aria-label', label);
      const interval = this.motion.matches ? 60000 : 1000;
      this.timer = setTimeout(() => this.draw(), interval - now.getTime() % interval);
    }
  }

  if (!customElements.get(tag)) customElements.define(tag, SugarTimeDial);
  window.SugarSignatureFace = {
    render: (tone = 'ink') => '<sugar-time-dial tone="' + (tone === 'silver' ? 'silver' : 'ink') + '"></sugar-time-dial>'
  };
})();
