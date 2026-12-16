ALTER TABLE chat_members
ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'member';

ALTER TABLE chat_members
ADD CONSTRAINT valid_member_role
CHECK (role IN ('admin', 'member'));