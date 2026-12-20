# iBig Store

[Открыть сайт на GitHub Pages](https://manuiloffanton-source.github.io/ibig-store-v2/)

Мобильная витрина iBig Store в Улан-Удэ. На главной странице собраны хиты и акции, Trade-in, отзывы и адреса магазинов. Корзина, поиск и карточки товаров используют действующий сайт iBig.

## Локальный запуск

Для работы понадобится Node.js 22.12+ и npm.

```sh
npm ci
npm run dev
```

## Сборка и публикация

```sh
npm run build
npm run preview
```

Исходники находятся в ветке `main`. GitHub Pages публикует корень ветки `gh-pages`. Для обновления сайта после сборки поместите содержимое `dist` в корень этой ветки, сохранив файл `.nojekyll`.
