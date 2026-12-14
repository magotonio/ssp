import common from './es/common.json';
import home from './es/home.json';
import introduction from './es/introduction.json';
import lesson1 from './es/lesson1.json';
import lesson2 from './es/lesson2.json';
import lesson3 from './es/lesson3.json';
import lesson4 from './es/lesson4.json';
import lesson5 from './es/lesson5.json';
import lesson6 from './es/lesson6.json';
import lesson7 from './es/lesson7.json';
import lesson8 from './es/lesson8.json';
import tools from './es/tools.json';

export const es = {
  common,
  home,
  tools,
  introduction,
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
  lesson8,
} as const;

export type Translations = typeof es;
