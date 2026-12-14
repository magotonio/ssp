import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { CourseProgressService } from './course/course-progress.service';
import { I18nService } from './i18n/i18n.service';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: () => inject(I18nService).routeTitle('home'),
    data: { titleKey: 'home' },
    loadComponent: () => import('./home/home').then((module) => module.Home),
  },
  {
    path: 'curso',
    pathMatch: 'full',
    redirectTo: () => inject(CourseProgressService).targetCourseRoute(),
  },
  {
    path: 'curso/introduccion',
    title: () => inject(I18nService).routeTitle('introduction'),
    data: { titleKey: 'introduction' },
    loadComponent: () =>
      import('./course/introduction/introduction').then((module) => module.Introduction),
  },
  {
    path: 'curso/leccion-1',
    title: () => inject(I18nService).routeTitle('lesson1'),
    data: { titleKey: 'lesson1' },
    loadComponent: () =>
      import('./course/lesson1/lesson1').then((module) => module.Lesson1),
  },
  {
    path: 'curso/leccion-2',
    title: () => inject(I18nService).routeTitle('lesson2'),
    data: { titleKey: 'lesson2' },
    loadComponent: () =>
      import('./course/lesson2/lesson2').then((module) => module.Lesson2),
  },
  {
    path: 'curso/leccion-3',
    title: () => inject(I18nService).routeTitle('lesson3'),
    data: { titleKey: 'lesson3' },
    loadComponent: () =>
      import('./course/lesson3/lesson3').then((module) => module.Lesson3),
  },
  {
    path: 'curso/leccion-4',
    title: () => inject(I18nService).routeTitle('lesson4'),
    data: { titleKey: 'lesson4' },
    loadComponent: () =>
      import('./course/lesson4/lesson4').then((module) => module.Lesson4),
  },
  {
    path: 'curso/leccion-5',
    title: () => inject(I18nService).routeTitle('lesson5'),
    data: { titleKey: 'lesson5' },
    loadComponent: () =>
      import('./course/lesson5/lesson5').then((module) => module.Lesson5),
  },
  {
    path: 'curso/leccion-6',
    title: () => inject(I18nService).routeTitle('lesson6'),
    data: { titleKey: 'lesson6' },
    loadComponent: () =>
      import('./course/lesson6/lesson6').then((module) => module.Lesson6),
  },
  {
    path: 'curso/leccion-7',
    title: () => inject(I18nService).routeTitle('lesson7'),
    data: { titleKey: 'lesson7' },
    loadComponent: () =>
      import('./course/lesson7/lesson7').then((module) => module.Lesson7),
  },
  {
    path: 'curso/leccion-8',
    title: () => inject(I18nService).routeTitle('lesson8'),
    data: { titleKey: 'lesson8' },
    loadComponent: () =>
      import('./course/lesson8/lesson8').then((module) => module.Lesson8),
  },
  {
    path: 'herramientas',
    title: () => inject(I18nService).routeTitle('tools'),
    data: { titleKey: 'tools' },
    loadComponent: () => import('./tools/tools').then((module) => module.Tools),
  },
  {
    path: 'herramientas/baraja',
    title: () => inject(I18nService).routeTitle('shuffledDeck'),
    data: { titleKey: 'shuffledDeck' },
    loadComponent: () =>
      import('./tools/shuffled-deck/shuffled-deck').then((module) => module.ShuffledDeck),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
