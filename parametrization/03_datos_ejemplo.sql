-- ============================================================
-- Datos de ejemplo ficticios
-- Solo para pruebas locales y demostracion. Nunca usar en produccion.
-- ============================================================

-- Cuentas de acceso (authentication)
-- Cuenta de prueba verificada (contrasena entregada por medio privado).
-- Hash con formato: scrypt$<salt_hex>$<hash_hex>
INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
VALUES (
    'prueba@sena.edu.co',
    'Cuenta de Prueba',
    'scrypt$7fdfd4933bf08b6a2bd57d425cd05f0a$d82d21c7d3311254492764ed9e79fcd6e9b1fdd89ff29723e3c05b74a7ab6aa6f38c8de80f07b68778f5635f969742375e30d4a26523fedc3f7b071c61349447',
    TRUE
)
ON CONFLICT (correo) DO NOTHING;

-- Cuenta creada solo por OAuth (sin contrasena).
INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
VALUES ('oauth.demo@sena.edu.co', 'Cuenta OAuth Demo', NULL, TRUE)
ON CONFLICT (correo) DO NOTHING;

INSERT INTO authentication.identidad_oauth (cuenta_id, proveedor, proveedor_sub, correo)
SELECT id, 'google', 'google-demo-sub-001', 'oauth.demo@sena.edu.co'
FROM authentication.cuenta
WHERE correo = 'oauth.demo@sena.edu.co'
ON CONFLICT (proveedor, proveedor_sub) DO NOTHING;

-- Redes sociales (personal_management)
INSERT INTO personal_management.red_social (nombre) VALUES
    ('Facebook'),
    ('Instagram'),
    ('LinkedIn'),
    ('TikTok')
ON CONFLICT (nombre) DO NOTHING;

-- Personas
INSERT INTO personal_management.usuario (nombre, fecha_nacimiento, ciudad, estado) VALUES
    ('Ana Maria Torres',   '1995-03-14', 'Bogota',     1),
    ('Carlos Andres Perez', '1988-07-22', 'Medellin',   1),
    ('Lucia Fernandez',    '2000-11-05', 'Cali',       1),
    ('Jorge Ramirez',      '1979-01-30', 'Barranquilla', 1),
    ('Sofia Gomez',        '1992-06-18', 'Cartagena',  0)
ON CONFLICT DO NOTHING;

-- Telefonos
INSERT INTO personal_management.telefono (usuario_id, numero, tipo, activo)
SELECT id, '+573001112233', 'Celular', TRUE FROM personal_management.usuario WHERE nombre = 'Ana Maria Torres'
UNION ALL
SELECT id, '6015556677', 'Fijo', TRUE FROM personal_management.usuario WHERE nombre = 'Ana Maria Torres'
UNION ALL
SELECT id, '+573104445566', 'Celular', TRUE FROM personal_management.usuario WHERE nombre = 'Carlos Andres Perez'
UNION ALL
SELECT id, '+573207778899', 'Trabajo', FALSE FROM personal_management.usuario WHERE nombre = 'Lucia Fernandez'
UNION ALL
SELECT id, '+573155550000', 'Celular', TRUE FROM personal_management.usuario WHERE nombre = 'Jorge Ramirez';

-- Perfiles sociales
INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id, u.id, 'https://facebook.com/ana.torres'
FROM personal_management.red_social r, personal_management.usuario u
WHERE r.nombre = 'Facebook' AND u.nombre = 'Ana Maria Torres'
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id, u.id, 'https://instagram.com/carlosperez'
FROM personal_management.red_social r, personal_management.usuario u
WHERE r.nombre = 'Instagram' AND u.nombre = 'Carlos Andres Perez'
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id, u.id, 'https://linkedin.com/in/luciafernandez'
FROM personal_management.red_social r, personal_management.usuario u
WHERE r.nombre = 'LinkedIn' AND u.nombre = 'Lucia Fernandez'
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;
