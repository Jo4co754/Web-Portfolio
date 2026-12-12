/* Acá cargás lo que va cambiando. Una sección aparece sola cuando tiene al menos un elemento. */
window.PORTFOLIO = {
  contact: { user: 'Joacomarre', host: 'gmail.com', wa: '59892727427' }, // cuando tengas un correo más formal, cambialo acá
  cv: '', // por ejemplo 'cv/Joaquin-Marrero-CV.pdf'; si queda vacío, el botón no aparece

  // { nombre, tipo, paquete, resumen, stack: ['HTML','CSS'], demo: 'https://...', repo: 'https://...', imagen: 'img/captura.webp', alt: 'Qué se ve' }
  webs: [],

  // { titulo, ruta, fecha, herramientas: ['Wireshark'], resumen, enlace: 'https://...' }  (sin flags ni respuestas)
  // { nombre, negocio, texto }  (solo con permiso del cliente; se pueden pedir en testimonio.html)
  testimonios: [],

  labs: []
};
