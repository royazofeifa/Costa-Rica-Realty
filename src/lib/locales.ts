export const locales = ["es", "en", "pt", "fr", "zh", "ru", "he"] as const;

export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  es: "ES",
  en: "EN",
  pt: "PT",
  fr: "FR",
  zh: "中文",
  ru: "RU",
  he: "עברית",
};

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export const dictionaries: Record<
  Locale,
  {
    nav: { properties: string; provinces: string; admin: string; contact: string };
    hero: { eyebrow: string; title: string; body: string; cta: string; secondary: string };
    filters: {
      title: string;
      province: string;
      zone: string;
      type: string;
      all: string;
      search: string;
      house: string;
      lot: string;
      farm: string;
    };
    sections: {
      featured: string;
      featuredBody: string;
      provinces: string;
      provincesBody: string;
      results: string;
      zones: string;
      details: string;
      gallery: string;
      contactSeller: string;
    };
    admin: {
      title: string;
      add: string;
      edit: string;
      delete: string;
      save: string;
      back: string;
      newTitle: string;
      editTitle: string;
      empty: string;
    };
    labels: {
      price: string;
      area: string;
      bedrooms: string;
      bathrooms: string;
      featured: string;
      active: string;
      inactive: string;
      images: string;
      cover: string;
    };
  }
> = {
  es: {
    nav: { properties: "Propiedades", provinces: "Provincias", admin: "Admin", contact: "Contacto" },
    hero: {
      eyebrow: "Bienes raices en Costa Rica",
      title: "Casas, lotes y fincas para compradores locales e internacionales",
      body: "Explore oportunidades por provincia y zona, con fotografias, detalles completos y contacto directo por WhatsApp.",
      cta: "Ver propiedades",
      secondary: "Panel admin",
    },
    filters: {
      title: "Buscar propiedad",
      province: "Provincia",
      zone: "Zona",
      type: "Tipo",
      all: "Todas",
      search: "Buscar",
      house: "Casa",
      lot: "Lote",
      farm: "Finca",
    },
    sections: {
      featured: "Propiedades destacadas",
      featuredBody: "Una muestra rotativa con al menos una opcion por provincia.",
      provinces: "Buscar por provincia",
      provincesBody: "Seleccione una provincia y luego una zona para ver propiedades mas especificas.",
      results: "Resultados",
      zones: "Zonas disponibles",
      details: "Detalles de la propiedad",
      gallery: "Galeria",
      contactSeller: "Contactar vendedor",
    },
    admin: {
      title: "Panel de propiedades",
      add: "Agregar propiedad",
      edit: "Editar",
      delete: "Eliminar",
      save: "Guardar propiedad",
      back: "Volver",
      newTitle: "Nueva propiedad",
      editTitle: "Editar propiedad",
      empty: "Todavia no hay propiedades.",
    },
    labels: {
      price: "Precio",
      area: "Area",
      bedrooms: "Habitaciones",
      bathrooms: "Banos",
      featured: "Destacada",
      active: "Activa",
      inactive: "Inactiva",
      images: "Fotos",
      cover: "Portada",
    },
  },
  en: {
    nav: { properties: "Properties", provinces: "Provinces", admin: "Admin", contact: "Contact" },
    hero: {
      eyebrow: "Real estate in Costa Rica",
      title: "Homes, lots and farms for local and international buyers",
      body: "Explore opportunities by province and area, with photos, full details and direct WhatsApp contact.",
      cta: "View properties",
      secondary: "Admin panel",
    },
    filters: {
      title: "Find a property",
      province: "Province",
      zone: "Area",
      type: "Type",
      all: "All",
      search: "Search",
      house: "House",
      lot: "Lot",
      farm: "Farm",
    },
    sections: {
      featured: "Featured properties",
      featuredBody: "A rotating selection with at least one option from each province.",
      provinces: "Search by province",
      provincesBody: "Choose a province, then drill into an area for more specific listings.",
      results: "Results",
      zones: "Available areas",
      details: "Property details",
      gallery: "Gallery",
      contactSeller: "Contact seller",
    },
    admin: {
      title: "Property admin",
      add: "Add property",
      edit: "Edit",
      delete: "Delete",
      save: "Save property",
      back: "Back",
      newTitle: "New property",
      editTitle: "Edit property",
      empty: "There are no properties yet.",
    },
    labels: {
      price: "Price",
      area: "Area",
      bedrooms: "Bedrooms",
      bathrooms: "Bathrooms",
      featured: "Featured",
      active: "Active",
      inactive: "Inactive",
      images: "Photos",
      cover: "Cover",
    },
  },
  pt: {
    nav: { properties: "Imoveis", provinces: "Provincias", admin: "Admin", contact: "Contato" },
    hero: {
      eyebrow: "Imoveis na Costa Rica",
      title: "Casas, lotes e fazendas para compradores locais e internacionais",
      body: "Explore oportunidades por provincia e zona, com fotos, detalhes completos e contato direto por WhatsApp.",
      cta: "Ver imoveis",
      secondary: "Painel admin",
    },
    filters: {
      title: "Buscar imovel",
      province: "Provincia",
      zone: "Zona",
      type: "Tipo",
      all: "Todos",
      search: "Buscar",
      house: "Casa",
      lot: "Lote",
      farm: "Fazenda",
    },
    sections: {
      featured: "Imoveis destacados",
      featuredBody: "Uma selecao rotativa com pelo menos uma opcao por provincia.",
      provinces: "Buscar por provincia",
      provincesBody: "Escolha uma provincia e depois uma zona para ver opcoes mais especificas.",
      results: "Resultados",
      zones: "Zonas disponiveis",
      details: "Detalhes do imovel",
      gallery: "Galeria",
      contactSeller: "Contatar vendedor",
    },
    admin: {
      title: "Painel de imoveis",
      add: "Adicionar imovel",
      edit: "Editar",
      delete: "Eliminar",
      save: "Salvar imovel",
      back: "Voltar",
      newTitle: "Novo imovel",
      editTitle: "Editar imovel",
      empty: "Ainda nao ha imoveis.",
    },
    labels: {
      price: "Preco",
      area: "Area",
      bedrooms: "Quartos",
      bathrooms: "Banheiros",
      featured: "Destaque",
      active: "Ativo",
      inactive: "Inativo",
      images: "Fotos",
      cover: "Capa",
    },
  },
  fr: {
    nav: { properties: "Biens", provinces: "Provinces", admin: "Admin", contact: "Contact" },
    hero: {
      eyebrow: "Immobilier au Costa Rica",
      title: "Maisons, terrains et fermes pour acheteurs locaux et internationaux",
      body: "Explorez les opportunites par province et zone, avec photos, details complets et contact WhatsApp direct.",
      cta: "Voir les biens",
      secondary: "Admin",
    },
    filters: {
      title: "Chercher un bien",
      province: "Province",
      zone: "Zone",
      type: "Type",
      all: "Tous",
      search: "Chercher",
      house: "Maison",
      lot: "Terrain",
      farm: "Ferme",
    },
    sections: {
      featured: "Biens en vedette",
      featuredBody: "Une selection rotative avec au moins une option par province.",
      provinces: "Recherche par province",
      provincesBody: "Choisissez une province puis une zone pour voir des biens plus precis.",
      results: "Resultats",
      zones: "Zones disponibles",
      details: "Details du bien",
      gallery: "Galerie",
      contactSeller: "Contacter le vendeur",
    },
    admin: {
      title: "Administration des biens",
      add: "Ajouter un bien",
      edit: "Modifier",
      delete: "Supprimer",
      save: "Enregistrer",
      back: "Retour",
      newTitle: "Nouveau bien",
      editTitle: "Modifier le bien",
      empty: "Il n'y a pas encore de biens.",
    },
    labels: {
      price: "Prix",
      area: "Surface",
      bedrooms: "Chambres",
      bathrooms: "Salles de bain",
      featured: "Vedette",
      active: "Actif",
      inactive: "Inactif",
      images: "Photos",
      cover: "Couverture",
    },
  },
  zh: {
    nav: { properties: "房产", provinces: "省份", admin: "管理", contact: "联系" },
    hero: {
      eyebrow: "哥斯达黎加房地产",
      title: "面向本地和国际买家的住宅、地块和农场",
      body: "按省份和区域浏览机会，查看照片、完整详情，并通过 WhatsApp 直接联系。",
      cta: "查看房产",
      secondary: "管理面板",
    },
    filters: {
      title: "查找房产",
      province: "省份",
      zone: "区域",
      type: "类型",
      all: "全部",
      search: "搜索",
      house: "住宅",
      lot: "地块",
      farm: "农场",
    },
    sections: {
      featured: "精选房产",
      featuredBody: "轮播展示每个省份至少一个房产。",
      provinces: "按省份搜索",
      provincesBody: "选择省份后，再进入区域查看更具体的房源。",
      results: "结果",
      zones: "可选区域",
      details: "房产详情",
      gallery: "图库",
      contactSeller: "联系卖家",
    },
    admin: {
      title: "房产管理",
      add: "新增房产",
      edit: "编辑",
      delete: "删除",
      save: "保存房产",
      back: "返回",
      newTitle: "新房产",
      editTitle: "编辑房产",
      empty: "暂无房产。",
    },
    labels: {
      price: "价格",
      area: "面积",
      bedrooms: "卧室",
      bathrooms: "浴室",
      featured: "精选",
      active: "启用",
      inactive: "停用",
      images: "照片",
      cover: "封面",
    },
  },
  ru: {
    nav: { properties: "Объекты", provinces: "Провинции", admin: "Админ", contact: "Контакт" },
    hero: {
      eyebrow: "Недвижимость в Коста-Рике",
      title: "Дома, участки и фермы для местных и иностранных покупателей",
      body: "Ищите варианты по провинции и зоне, смотрите фото, полные детали и связывайтесь напрямую через WhatsApp.",
      cta: "Смотреть объекты",
      secondary: "Админ-панель",
    },
    filters: {
      title: "Найти объект",
      province: "Провинция",
      zone: "Зона",
      type: "Тип",
      all: "Все",
      search: "Поиск",
      house: "Дом",
      lot: "Участок",
      farm: "Ферма",
    },
    sections: {
      featured: "Рекомендуемые объекты",
      featuredBody: "Ротационная подборка минимум с одним вариантом из каждой провинции.",
      provinces: "Поиск по провинции",
      provincesBody: "Выберите провинцию, затем зону, чтобы увидеть более точные предложения.",
      results: "Результаты",
      zones: "Доступные зоны",
      details: "Детали объекта",
      gallery: "Галерея",
      contactSeller: "Связаться с продавцом",
    },
    admin: {
      title: "Управление объектами",
      add: "Добавить объект",
      edit: "Редактировать",
      delete: "Удалить",
      save: "Сохранить объект",
      back: "Назад",
      newTitle: "Новый объект",
      editTitle: "Редактировать объект",
      empty: "Пока нет объектов.",
    },
    labels: {
      price: "Цена",
      area: "Площадь",
      bedrooms: "Спальни",
      bathrooms: "Ванные",
      featured: "Рекомендуемый",
      active: "Активен",
      inactive: "Неактивен",
      images: "Фото",
      cover: "Обложка",
    },
  },
  he: {
    nav: { properties: "נכסים", provinces: "מחוזות", admin: "ניהול", contact: "צור קשר" },
    hero: {
      eyebrow: "נדל״ן בקוסטה ריקה",
      title: "בתים, מגרשים וחוות לקונים מקומיים ובינלאומיים",
      body: "גלו הזדמנויות לפי מחוז ואזור, עם תמונות, פרטים מלאים וקשר ישיר ב-WhatsApp.",
      cta: "צפייה בנכסים",
      secondary: "לוח ניהול",
    },
    filters: {
      title: "חיפוש נכס",
      province: "מחוז",
      zone: "אזור",
      type: "סוג",
      all: "הכל",
      search: "חיפוש",
      house: "בית",
      lot: "מגרש",
      farm: "חווה",
    },
    sections: {
      featured: "נכסים מומלצים",
      featuredBody: "בחירה מתחלפת עם לפחות נכס אחד מכל מחוז.",
      provinces: "חיפוש לפי מחוז",
      provincesBody: "בחרו מחוז ואז אזור כדי לראות נכסים מדויקים יותר.",
      results: "תוצאות",
      zones: "אזורים זמינים",
      details: "פרטי הנכס",
      gallery: "גלריה",
      contactSeller: "יצירת קשר עם המוכר",
    },
    admin: {
      title: "ניהול נכסים",
      add: "הוספת נכס",
      edit: "עריכה",
      delete: "מחיקה",
      save: "שמירת נכס",
      back: "חזרה",
      newTitle: "נכס חדש",
      editTitle: "עריכת נכס",
      empty: "עדיין אין נכסים.",
    },
    labels: {
      price: "מחיר",
      area: "שטח",
      bedrooms: "חדרי שינה",
      bathrooms: "חדרי רחצה",
      featured: "מומלץ",
      active: "פעיל",
      inactive: "לא פעיל",
      images: "תמונות",
      cover: "תמונה ראשית",
    },
  },
};
