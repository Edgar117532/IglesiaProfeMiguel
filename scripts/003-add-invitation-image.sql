-- Agregar campo de imagen a invitaciones
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS image_url TEXT;
