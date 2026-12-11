DELETE FROM `jobs` WHERE `id` NOT IN (SELECT max(`id`) FROM `jobs` GROUP BY `file_id`);--> statement-breakpoint
DROP INDEX `jobs_file_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `jobs_file_idx` ON `jobs` (`file_id`);