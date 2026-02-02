
import { RestaurantData, Language, LocalizedString } from './types';

export const createLoc = (base: string): LocalizedString => ({
  es: base
});

export const INITIAL_DATA: RestaurantData = {
  "name": {
    "es": "La Famiglia Gourmet"
  },
  "tagline": {
    "es": "Gourmet Experience"
  },
  "address": {
    "es": "Calle de Velázquez, 12, Madrid"
  },
  "phone": "+34 912 345 678",
  "socials": {
    "instagram": "https://instagram.com",
    "facebook": "https://facebook.com",
    "delivery": "",
    "googleMaps": "https://maps.google.com"
  },
  "hero": {
    "image": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1200&auto=format&fit=crop",
    "title": {
      "es": "El arte del gusto"
    },
    "subtitle": {
      "es": "Cocina tradicional con técnicas modernas."
    },
    "badge": {
      "es": "Novedades"
    }
  },
  "categories": [
    {
      "id": "breakfast",
      "title": {
        "es": "Desayunos"
      },
      "items": [
        {
          "id": "b1",
          "name": {
            "es": "Benedict con Salmón"
          },
          "description": {
            "es": "Huevos poché sobre brioche con salmón y salsa holandesa"
          },
          "price": 14.5,
          "image": "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop"
        },
        {
          "id": "0.8171680103559424",
          "name": {
            "es": "Nuevo Plato"
          },
          "description": {
            "es": "Escribe aquí la descripción..."
          },
          "price": 0,
          "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop"
        },
        {
          "id": "0.9944547786349152",
          "name": {
            "es": "Nuevo Plato"
          },
          "description": {
            "es": "Escribe aquí la descripción..."
          },
          "price": 0,
          "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop"
        },
        {
          "id": "0.8405279341720987",
          "name": {
            "es": "Nuevo Plato"
          },
          "description": {
            "es": "Escribe aquí la descripción..."
          },
          "price": 0,
          "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop"
        }
      ]
    },
    {
      "id": "m2n3t607q",
      "title": {
        "es": "Nueva Categoría"
      },
      "items": []
    },
    {
      "id": "7zbwwpdlp",
      "title": {
        "es": "Nueva Categoría"
      },
      "items": []
    },
    {
      "id": "0wea9y5pr",
      "title": {
        "es": "Nueva Categoría"
      },
      "items": []
    },
    {
      "id": "5vcl9iazl",
      "title": {
        "es": "Nueva Categoría"
      },
      "items": []
    },
    {
      "id": "ko2obma08",
      "title": {
        "es": "Nueva Categoría"
      },
      "items": []
    }
  ]
};

export const TRANSLATIONS: Record<Language, any> = {
  es: { 
    menu: "Menú", 
    reserve: "Reserva", 
    items: "items", 
    selection: "Selección del Chef", 
    empty: "El menú está vacío.", 
    admin_title: "Gestión", 
    admin_mode: "Modo editor", 
    general: "General", 
    banner: "Banner", 
    menu_editor: "Menú", 
    socials: "Social", 
    save: "Guardar", 
    cancel: "Cancelar", 
    password_title: "Acceso", 
    password_desc: "Contraseña", 
    unlock: "Entrar", 
    upload: "Subir", 
    add_cat: "Nueva Cat.", 
    add_item: "Añadir", 
    price: "Precio", 
    desc: "Descripción", 
    photo: "Foto", 
    change_photo: "Cambiar", 
    ai_magic: "Magia...", 
    ai_improve: "Mejorar con AI", 
    rights: "Derechos reservados", 
    lang_name: "Español",
    sync: "Actualización / Nube",
    sync_title: "Actualización Global del Menú",
    sync_desc: "Como el sitio funciona sin una base de datos persistente, para que sus cambios sean visibles para todos los usuarios en todos los dispositivos, es necesario actualizar el código del programa.",
    sync_step1: "Haz clic en el botón de abajo para copiar tus ajustes.",
    sync_step2: "Envía el texto copiado al chat (al asistente de IA).",
    sync_step3: "Actualizaré el sitio y los cambios serán permanentes para todos.",
    sync_copy: "COPIAR CÓDIGO PARA IA",
    sync_copied: "¡COPIADO!",
    sync_emergency: "Sincronización de Emergencia",
    sync_reset: "Cargar Versión Original (Restablecer)",
    sync_confirm: "Esto borrará todos los cambios locales no guardados. ¿Continuar?"
  }
};
