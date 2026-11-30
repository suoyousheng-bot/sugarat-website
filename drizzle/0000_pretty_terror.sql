CREATE TABLE `bineu_auth_challenges` (
	`email_key` text PRIMARY KEY NOT NULL,
	`id` text NOT NULL,
	`code_hash` text NOT NULL,
	`expires_at` integer NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`ready` integer DEFAULT 0 NOT NULL,
	`consumed_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `bineu_rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `bineu_limits_expiry` ON `bineu_rate_limits` (`expires_at`);--> statement-breakpoint
CREATE TABLE `bineu_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`client_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`status` text NOT NULL,
	`items_json` text NOT NULL,
	`currency` text NOT NULL,
	`subtotal` integer NOT NULL,
	`total` integer,
	`shipping` integer,
	`tax` integer,
	`stripe_session_id` text,
	`checkout_url` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`expires_at` integer,
	`paid_at` integer,
	`shipping_json` text,
	FOREIGN KEY (`user_id`) REFERENCES `bineu_users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bineu_order_intent` ON `bineu_orders` (`user_id`,`client_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `bineu_order_stripe_session` ON `bineu_orders` (`stripe_session_id`);--> statement-breakpoint
CREATE INDEX `bineu_orders_owner` ON `bineu_orders` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `bineu_sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `bineu_users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `bineu_sessions_expiry` ON `bineu_sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `bineu_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bineu_users_email_unique` ON `bineu_users` (`email`);--> statement-breakpoint
CREATE TABLE `bineu_webhook_events` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`created_at` integer NOT NULL
);
