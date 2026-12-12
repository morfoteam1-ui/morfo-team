// Адрес backend API.
// После деплоя backend на Render впишите его адрес вместо пустой строки ниже,
// например 'https://insight-medicine-backend.onrender.com'.
// Пока адрес не задан, опубликованный сайт показывает встроенный контент,
// а кнопки входа и регистрации скрыты. При запуске сайта на своём компьютере
// (localhost) по умолчанию используется локальный backend на порту 4000.
(function(){
  var PRODUCTION_API = '';
  var isLocal = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  window.API_BASE_URL = window.API_BASE_URL || PRODUCTION_API || (isLocal ? 'http://localhost:4000' : '');
})();
