import { api } from '../lib/api';

export const CONTACT_EMAIL_FALLBACK = 'contacto@alquilerperu.pe';

let cachedContactEmail: string | null = null;

export async function fetchContactEmail(): Promise<string> {
  if (cachedContactEmail) return cachedContactEmail;
  try {
    const res = await api.get<{ email: string }>('/api/v1/contact');
    const email = res.data?.email?.trim();
    if (email) {
      cachedContactEmail = email;
      return email;
    }
  } catch {}
  return CONTACT_EMAIL_FALLBACK;
}

export function getContactEmail() {
  return cachedContactEmail ?? CONTACT_EMAIL_FALLBACK;
}

export function clearContactEmailCache() {
  cachedContactEmail = null;
}

export const PRIVACY_TITLE = 'Aviso de Privacidad';
export const TERMS_TITLE = 'Términos y Condiciones';

export function getPrivacySections(contactEmail: string): { title: string; body: string }[] {
  return [
    { title: 'Responsable del tratamiento', body: `Alquiler Peruano ("la plataforma") es responsable de tus datos personales. Para cualquier consulta o solicitud de derechos ARCO (acceso, rectificación, cancelación u oposición), escríbenos a ${contactEmail}.` },
    { title: 'Datos que recopilamos', body: 'Correo electrónico, contraseña (almacenada cifrada), nombres y apellidos, DNI, fecha de nacimiento, teléfono, dirección, preferencias de convivencia (ocupantes, mascotas, fumador), fotos y datos de las publicaciones y reservas que realices.' },
    { title: 'Finalidad', body: 'Verificar tu identidad y generar confianza en la comunidad, crear y gestionar tu cuenta, publicar inmuebles, gestionar reservas y permitir el contacto entre usuarios. El DNI se usa únicamente para validación y nunca se muestra a otros usuarios.' },
    { title: 'Datos visibles para otros usuarios', body: 'Tu nombre y teléfono pueden mostrarse a otros usuarios que hayan iniciado sesión en tus publicaciones o reservas aprobadas. Puedes activar o desactivar el contacto por WhatsApp desde tu perfil.' },
    { title: 'Conservación, seguridad y transferencia', body: 'Conservamos tus datos mientras tu cuenta esté activa y aplicamos medidas técnicas de seguridad. La plataforma puede alojar información en servidores de terceros fuera del Perú, bajo estándares de protección adecuados.' },
    { title: 'Tus derechos', body: `Puedes solicitar acceso, rectificación, cancelación u oposición al tratamiento de tus datos escribiendo a ${contactEmail}. También puedes desactivar tu cuenta o solicitar la eliminación de tus datos conforme a la ley vigente (Ley N° 29733).` },
  ];
}

export function getTermsSections(contactEmail: string): { title: string; body: string }[] {
  return [
    { title: 'Uso de la plataforma', body: 'Alquiler Peruano conecta a personas que desean alquilar o vender inmuebles con interesados. Debes ser mayor de 18 años y proporcionar información veraz y actualizada.' },
    { title: 'Publicaciones', body: 'Eres responsable de la veracidad de tus anuncios, precios, fotos y disponibilidad. Se prohíbe publicar contenido fraudulento, discriminatorio, ilícito o que infrinja derechos de terceros.' },
    { title: 'Reservas y contacto', body: 'Las reservas están sujetas a la aprobación del propietario. La plataforma facilita el contacto y la gestión de reservas, pero no procesa pagos ni garantiza la celebración de contratos entre las partes.' },
    { title: 'Cuenta y seguridad', body: 'Debes mantener tu contraseña en secreto y notificar cualquier uso no autorizado. Podemos suspender o desactivar cuentas que incumplan estos términos o representen un riesgo para la comunidad.' },
    { title: 'Contacto', body: `Para consultas sobre estos términos, escríbenos a ${contactEmail}.` },
  ];
}
