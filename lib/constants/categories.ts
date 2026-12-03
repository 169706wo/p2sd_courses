export interface CategoryMenu {
  id: string;
  name: string; // 이수구분
  subcategories: string[]; // 이수영역
}

export const COURSE_CATEGORIES: CategoryMenu[] = [
  {
    id: "basic",
    name: "기초교양",
    subcategories: [
      "학문의기초"
    ]
  },
  {
    id: "core",
    name: "핵심교양",
    subcategories: [
      "(핵심)INU세미나",
      "(핵심)과학기술",
      "(핵심)사회",
      "(핵심)예술체육",
      "(핵심)외국어",
      "(핵심)인문"
    ]
  },
  {
    id: "advanced",
    name: "심화교양",
    subcategories: [
      "과학기술",
      "사회",
      "예술체육",
      "외국어",
      "인문"
    ]
  }
];
