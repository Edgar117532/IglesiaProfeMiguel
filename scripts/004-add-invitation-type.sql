-- Agregar campo tipo a invitaciones (invitation = formulario de invitación, birthday = cumpleaños)
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS type VARCHAR(20) DEFAULT 'invitation';

-- Agregar campo member_id para invitaciones de cumpleaños (referencia al miembro)
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS member_id INTEGER REFERENCES members(id) ON DELETE CASCADE;

-- Agregar mensaje personalizado para las invitaciones
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS custom_message TEXT;
