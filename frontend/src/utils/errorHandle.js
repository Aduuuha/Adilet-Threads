export const handleApiError = (error) => {
  if (error.response) {
    // Ошибка от сервера
    const message = error.response.data?.error || 'Ошибка сервера';
    console.error('API Error:', message);
    return message;
  } else if (error.request) {
    // Нет ответа от сервера
    console.error('Network Error:', error.request);
    return 'Ошибка сети. Проверьте подключение к интернету.';
  } else {
    // Другая ошибка
    console.error('Error:', error.message);
    return 'Произошла неожиданная ошибка.';
  }
};