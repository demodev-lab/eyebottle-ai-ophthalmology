-- Migration: Change user_id columns from UUID to text for Clerk compatibility
-- Purpose: Allow direct storage of Clerk user IDs (e.g., 'user_2zuWioQeIEMOyd8xCsWDD9eb6GN')
-- Affected tables: patients, myopia_threshold_settings, myopia_display_settings, emr_template_settings, user_profiles

-- Step 1: Drop existing foreign key constraints
alter table patients drop constraint if exists patients_user_id_fkey;
alter table myopia_threshold_settings drop constraint if exists myopia_threshold_settings_user_id_fkey;
alter table myopia_display_settings drop constraint if exists myopia_display_settings_user_id_fkey;
alter table emr_template_settings drop constraint if exists emr_template_settings_user_id_fkey;
alter table user_profiles drop constraint if exists user_profiles_user_id_fkey;

-- Step 2: Change user_id column type from UUID to text
-- Using USING clause to convert existing UUID values to text
alter table patients alter column user_id type text using user_id::text;
alter table myopia_threshold_settings alter column user_id type text using user_id::text;
alter table myopia_display_settings alter column user_id type text using user_id::text;
alter table emr_template_settings alter column user_id type text using user_id::text;
alter table user_profiles alter column user_id type text using user_id::text;

-- Step 3: Recreate foreign key constraints
-- Now referencing users.clerk_user_id instead of users.id
alter table patients add constraint patients_user_id_fkey 
  foreign key (user_id) references users(clerk_user_id) on delete cascade;
  
alter table myopia_threshold_settings add constraint myopia_threshold_settings_user_id_fkey 
  foreign key (user_id) references users(clerk_user_id) on delete cascade;
  
alter table myopia_display_settings add constraint myopia_display_settings_user_id_fkey 
  foreign key (user_id) references users(clerk_user_id) on delete cascade;
  
alter table emr_template_settings add constraint emr_template_settings_user_id_fkey 
  foreign key (user_id) references users(clerk_user_id) on delete cascade;
  
alter table user_profiles add constraint user_profiles_user_id_fkey 
  foreign key (user_id) references users(clerk_user_id) on delete cascade;

-- Step 4: Create indexes for performance optimization
create index if not exists idx_patients_user_id on patients(user_id);
create index if not exists idx_myopia_threshold_settings_user_id on myopia_threshold_settings(user_id);
create index if not exists idx_myopia_display_settings_user_id on myopia_display_settings(user_id);
create index if not exists idx_emr_template_settings_user_id on emr_template_settings(user_id);
create index if not exists idx_user_profiles_user_id on user_profiles(user_id);

-- Add comment to track this migration
comment on column patients.user_id is 'Clerk user ID (text format)';
comment on column myopia_threshold_settings.user_id is 'Clerk user ID (text format)';
comment on column myopia_display_settings.user_id is 'Clerk user ID (text format)';
comment on column emr_template_settings.user_id is 'Clerk user ID (text format)';
comment on column user_profiles.user_id is 'Clerk user ID (text format)';