export interface Category {
  slug: string;
  name: string;
  icon: string;
}

export interface Phenotype {
  slug: string;
  name: string;
  categorySlug: string;
}

export interface Season {
  slug: string;
  name: string;
}

export interface District {
  id: number;
  name: string;
}

export const CATEGORIES: Category[] = [
  { slug: "plant", name: "Растения", icon: "🌿" },
  { slug: "animal", name: "Животные", icon: "🐾" },
  { slug: "weather", name: "Погода", icon: "🌤" },
  { slug: "water", name: "Водоёмы", icon: "💧" },
  { slug: "soil", name: "Почва", icon: "🪨" },
];

export const PHENOTYPES: Phenotype[] = [
  { slug: "bud-swelling", name: "Набухание почек", categorySlug: "plant" },
  { slug: "leaf-unfolding", name: "Распускание листьев", categorySlug: "plant" },
  { slug: "flowering-start", name: "Начало цветения", categorySlug: "plant" },
  { slug: "mass-flowering", name: "Массовое цветение", categorySlug: "plant" },
  { slug: "fruiting-start", name: "Начало плодоношения", categorySlug: "plant" },
  { slug: "seed-ripening", name: "Созревание семян", categorySlug: "plant" },
  { slug: "leaf-color-change", name: "Изменение окраски листьев", categorySlug: "plant" },
  { slug: "leaf-fall", name: "Листопад", categorySlug: "plant" },
  { slug: "first-appearance", name: "Первое появление", categorySlug: "animal" },
  { slug: "migration", name: "Миграция", categorySlug: "animal" },
  { slug: "nesting", name: "Гнездование", categorySlug: "animal" },
  { slug: "molting", name: "Линька", categorySlug: "animal" },
  { slug: "disappearance", name: "Уход/исчезновение", categorySlug: "animal" },
  { slug: "first-frost", name: "Первый заморозок", categorySlug: "weather" },
  { slug: "last-frost", name: "Последний заморозок", categorySlug: "weather" },
  { slug: "first-snow", name: "Первый снег", categorySlug: "weather" },
  { slug: "freeze-up", name: "Ледостав", categorySlug: "water" },
  { slug: "ice-drift", name: "Ледоход", categorySlug: "water" },
];

export const SEASONS: Season[] = [
  { slug: "spring", name: "Весна" },
  { slug: "summer", name: "Лето" },
  { slug: "autumn", name: "Осень" },
  { slug: "winter", name: "Зима" },
];

export const DISTRICTS: District[] = [
  { id: 1, name: "Абыйский" },
  { id: 2, name: "Алданский" },
  { id: 3, name: "Аллаиховский" },
  { id: 4, name: "Амгинский" },
  { id: 5, name: "Анабарский" },
  { id: 6, name: "Булунский" },
  { id: 7, name: "Верхневилюйский" },
  { id: 8, name: "Верхнеколымский" },
  { id: 9, name: "Верхоянский" },
  { id: 10, name: "Вилюйский" },
  { id: 11, name: "Горный" },
  { id: 12, name: "Жиганский" },
  { id: 13, name: "Кобяйский" },
  { id: 14, name: "Ленский" },
  { id: 15, name: "Мегино-Кангаласский" },
  { id: 16, name: "Мирнинский" },
  { id: 17, name: "Момский" },
  { id: 18, name: "Намский" },
  { id: 19, name: "Нерюнгринский" },
  { id: 20, name: "Нижнеколымский" },
  { id: 21, name: "Нюрбинский" },
  { id: 22, name: "Оймяконский" },
  { id: 23, name: "Олёкминский" },
  { id: 24, name: "Оленёкский" },
  { id: 25, name: "Среднеколымский" },
  { id: 26, name: "Сунтарский" },
  { id: 27, name: "Таттинский" },
  { id: 28, name: "Томпонский" },
  { id: 29, name: "Усть-Алданский" },
  { id: 30, name: "Усть-Майский" },
  { id: 31, name: "Хангаласский" },
  { id: 32, name: "Чурапчинский" },
  { id: 33, name: "Эвено-Бытантайский" },
  { id: 34, name: "город Якутск" },
];
