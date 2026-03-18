/**
 * УПРАВЛЕНИЕ ДАННЫМИ ПАЦИЕНТА
 */

// Основной контент страницы
const mainContent = document.querySelector('main') || document.body;

// Переменные для работы с данными пациента (зарезервированы для будущего использования)
let saveFolderPath = '';
let currentPatientName = '';

/**
 * ФУНКЦИЯ: Обновление заголовка с ФИО пациента
 * @param {string} name - ФИО пациента
 */
function updatePatientHeader(name) {
  const headerDiv = document.querySelector('.header div:first-child');
  if (headerDiv) {
    headerDiv.textContent = `Пациент - ${name}`;
  }
}

// Загружаем последнее использованное имя из localStorage при старте
const lastPatientName = localStorage.getItem('lastPatientName');
if (lastPatientName) {
  document.getElementById('patientName').value = lastPatientName;
  updatePatientHeader(lastPatientName);
}

/**
 * ОБРАБОТЧИК: Сохранение имени пациента при вводе
 */
document.getElementById('patientName').addEventListener('input', (e) => {
  const name = e.target.value.trim();
  if (name) {
    localStorage.setItem('lastPatientName', name);
    updatePatientHeader(name);
  }
});


// Модальное окно анализа
(function() {
    // JavaScript для модального окна анализа
    
    /**
     * ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ DOM
     * Основные обработчики и настройка кастомных селектов
     */
    document.addEventListener('DOMContentLoaded', function() {
        
        /**
         * ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ: Настройка кастомного селекта
         * @param {string} triggerId - ID элемента, который открывает селект
         * @param {string} optionsId - ID контейнера с опциями
         * @param {string} selectedId - ID элемента для отображения выбранного значения
         * @param {Function} callback - функция, вызываемая при выборе опции
         */
        const setupCustomSelect = (triggerId, optionsId, selectedId, callback) => {
            // Получаем элементы DOM
            const trigger = document.getElementById(triggerId);
            const options = document.getElementById(optionsId);
            const selectedSpan = document.getElementById(selectedId);
            const customSelect = trigger.closest('.custom-select');
            
            if (!trigger || !options || !selectedSpan) return;
            
            // Открытие/закрытие селекта по клику на триггер
            trigger.addEventListener('click', (e) => {
                e.stopPropagation(); // Предотвращаем всплытие события
                customSelect.classList.toggle('open');
            });
            
            // Обработка клика по опциям
            options.querySelectorAll('.select-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const value = option.textContent;
                    selectedSpan.textContent = value;
                    
                    // Убираем выделение со всех опций
                    options.querySelectorAll('.select-option').forEach(opt => {
                        opt.classList.remove('selected');
                    });
                    
                    // Выделяем выбранную опцию
                    option.classList.add('selected');
                    
                    // Закрываем селект
                    customSelect.classList.remove('open');
                    
                    // Вызываем колбэк если есть
                    if (callback) callback(option.dataset.value, value);
                    
                    // Проверяем заполненность формы для активации кнопки
                    checkFormCompletion();
                });
            });
        };
        
        // Настройка селектов с колбэками для логирования
        setupCustomSelect('shotTypeTrigger', 'shotTypeOptions', 'selectedShotType', (value, text) => {
            console.log('Выбран тип снимка:', value);
        });
        
        setupCustomSelect('diagnosisTrigger', 'diagnosisOptions', 'selectedDiagnosis', (value, text) => {
            console.log('Выбран диагноз:', value);
        });
        
        /**
         * ГЛОБАЛЬНЫЙ ОБРАБОТЧИК: Закрытие селектов при клике вне
         */
        document.addEventListener('click', () => {
            document.querySelectorAll('.custom-select.open').forEach(select => {
                select.classList.remove('open');
            });
        });
        
        /**
         * УПРАВЛЕНИЕ ИЗОБРАЖЕНИЕМ: Поворот и отражение
         */
        let rotation = 0;      // Текущий угол поворота (0, 90, 180, 270)
        let flipped = false;   // Флаг отражения по горизонтали
        
        // Поворот изображения на 90 градусов
        document.getElementById('rotateBtn').addEventListener('click', () => {
            const img = document.getElementById('analysisImage');
            rotation = (rotation + 90) % 360;
            updateImageTransform(img);
        });
        
        // Отражение изображения по горизонтали
        document.getElementById('flipBtn').addEventListener('click', () => {
            const img = document.getElementById('analysisImage');
            flipped = !flipped;
            updateImageTransform(img);
        });
        
        /**
         * ФУНКЦИЯ: Обновление CSS-трансформации изображения
         * @param {HTMLElement} img - элемент изображения
         */
        function updateImageTransform(img) {
            let transform = '';
            if (rotation) transform += `rotate(${rotation}deg) `;
            if (flipped) transform += `scaleX(-1)`;
            img.style.transform = transform.trim();
            
            // Проверяем, не выходит ли изображение за пределы контейнера
            const container = document.getElementById('imagePreviewContainer');
            if (container) {
                container.style.overflow = 'hidden';
            }
        }
        
        /**
         * ФУНКЦИЯ: Проверка заполнения всех полей формы
         * Активирует/деактивирует кнопку отправки
         */
        function checkFormCompletion() {
            const shotType = document.getElementById('selectedShotType').textContent;
            const diagnosis = document.getElementById('selectedDiagnosis').textContent;
            const age = document.getElementById('patientAge').value;
            const sendBtn = document.getElementById('sendAnalysis');
            
            // Активируем кнопку только если все поля заполнены корректно
            if (shotType !== 'Выберите тип' && 
                diagnosis !== 'Выберите диагноз' && 
                age && age > 0) {
                sendBtn.classList.remove('disabled');
            } else {
                sendBtn.classList.add('disabled');
            }
        }
        
        // Отслеживание изменений в поле возраста
        document.getElementById('patientAge').addEventListener('input', checkFormCompletion);
        
        /**
         * ОБРАБОТЧИКИ КНОПОК УПРАВЛЕНИЯ МОДАЛЬНЫМ ОКНОМ
         */
        
        // Кнопка "Отмена" - закрывает модальное окно
        document.getElementById('cancelAnalysis').addEventListener('click', () => {
            document.getElementById('analysisOverlay').classList.remove('show');
        });
        
        // Кнопка "Отправить" - отправляет данные и закрывает окно
        document.getElementById('sendAnalysis').addEventListener('click', () => {
            // Проверка на заполненность формы
            if (document.getElementById('sendAnalysis').classList.contains('disabled')) {
                alert('Заполните все поля');
                return;
            }
            
            // Сбор данных из формы
            const shotType = document.getElementById('selectedShotType').textContent;
            const diagnosis = document.getElementById('selectedDiagnosis').textContent;
            const age = document.getElementById('patientAge').value;
            const ageUnit = document.getElementById('ageUnit').value;
            
            // Имитация отправки данных (в реальном приложении здесь будет AJAX-запрос)
            alert(`Анализ отправлен!\n\nТип снимка: ${shotType}\nДиагноз: ${diagnosis}\nВозраст: ${age} ${ageUnit}`);
            
            // Закрываем модальное окно
            document.getElementById('analysisOverlay').classList.remove('show');
        });
        
        /**
         * ГЛОБАЛЬНАЯ ФУНКЦИЯ: Открытие модального окна с выбранным изображением
         * Доступна из любого места как window.openAnalysisModal
         * @param {string} imageSrc - путь к изображению
         * @param {string} imageName - имя изображения
         */
        window.openAnalysisModal = function(imageSrc, imageName) {
            const overlay = document.getElementById('analysisOverlay');
            const analysisImg = document.getElementById('analysisImage');
            const selectedName = document.getElementById('selectedImageName');
            
            if (imageSrc) {
                analysisImg.src = imageSrc;
            }
            
            if (imageName) {
                selectedName.textContent = imageName;
            }
            
            // Сбрасываем трансформации при открытии нового изображения
            rotation = 0;
            flipped = false;
            analysisImg.style.transform = '';
            
            overlay.classList.add('show');
        };
    });
    
    /**
     * ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ И ОСНОВНАЯ ЛОГИКА МОДАЛЬНОГО ОКНА
     */
    
    // Хранилище изображений и текущее активное изображение
    window.images = {};
    window.activeImage = null;
    
    const app = document.getElementById('app');
    
    // Защита от повторной инициализации
    if (window.analysisModalInitialized) return;
    window.analysisModalInitialized = true;
    
    /**
     * ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ DOM
     * Все элементы модального окна
     */
    const analysisOverlay = document.getElementById('analysisOverlay');
    const closeAnalysisBtn = document.getElementById('closeAnalysisBtn');
    const cancelAnalysis = document.getElementById('cancelAnalysis');
    const doAnalysisBtn = document.getElementById('doAnalysis');
    const analysisImage = document.getElementById('analysisImage');
    const flipBtn = document.getElementById('flipBtn');
    const rotateBtn = document.getElementById('rotateBtn');
    const sendBtn = document.getElementById('sendAnalysis');
    const ageInput = document.getElementById('patientAge');
    const selectedImageName = document.getElementById('selectedImageName');
    const shotType = document.getElementById('shotType');
    const diagnosis = document.getElementById('diagnosis');

    // Состояние изображения
    let flipped = false;
    let rotation = 0;
    let currentAnalysisImage = null;

    /**
     * ФУНКЦИЯ: Получение активного изображения из глобальной области
     * @returns {HTMLElement|null} - элемент активного изображения
     */
    function getActiveImage() {
        // Пробуем получить из глобальной переменной
        if (typeof activeImage !== 'undefined') {
            return activeImage;
        }
        
        // Пробуем получить из window (если переменная глобальная)
        if (window.activeImage) {
            return window.activeImage;
        }
        
        // Пробуем получить из первого замыкания (для отладки)
        console.warn('activeImage not found in global scope');
        return null;
    }

    /**
     * ФУНКЦИЯ: Получение объекта images из глобальной области
     * @returns {Object} - объект с изображениями
     */
    function getImages() {
        if (typeof images !== 'undefined') {
            return images;
        }
        if (window.images) {
            return window.images;
        }
        console.warn('images not found in global scope');
        return {};
    }

    /**
     * ФУНКЦИЯ: Открытие модального окна анализа
     * Проверяет наличие активного изображения и загружает его данные
     */
    function openAnalysisModal() {
        console.log('openAnalysisModal called');
        
        const activeImg = getActiveImage();
        const imagesMap = getImages();
        
        // Проверяем, выбрано ли изображение
        if (!activeImg) {
            alert('Сначала выберите изображение для анализа');
            return;
        }

        // Получаем запись изображения по ID
        const record = imagesMap[activeImg.dataset.id];
        if (!record) {
            console.error('Record not found for id:', activeImg.dataset.id);
            alert('Изображение не найдено');
            return;
        }

        // Устанавливаем изображение для анализа
        currentAnalysisImage = activeImg;
        analysisImage.src = record.imgElement.src;
        selectedImageName.textContent = record.name;

        // Сбрасываем трансформации
        flipped = false;
        rotation = 0;
        analysisImage.style.transform = 'none';

        // Сбрасываем поля формы
        if (shotType) {
            const span = shotType.querySelector('span');
            if (span) span.textContent = 'Выберите тип';
        }
        
        if (diagnosis) {
            const span = diagnosis.querySelector('span');
            if (span) span.textContent = 'Выберите диагноз';
        }
        
        if (ageInput) ageInput.value = '';
        
        // Деактивируем кнопку отправки
        if (sendBtn) sendBtn.classList.add('disabled');

        // Показываем модальное окно
        analysisOverlay.classList.add('show');
        analysisOverlay.setAttribute('aria-hidden', 'false');
        
        // Блокируем основной контент
        document.body.classList.add('main-content-disabled');
        document.body.style.overflow = 'hidden';
    }

    /**
     * ФУНКЦИЯ: Закрытие модального окна анализа
     * Возвращает возможность взаимодействия с основным контентом
     */
    function closeAnalysisModal() {
        analysisOverlay.classList.remove('show');
        analysisOverlay.setAttribute('aria-hidden', 'true');
        
        // Разблокируем основной контент
        document.body.classList.remove('main-content-disabled');
        document.body.style.overflow = '';
    }

    /**
     * ФУНКЦИЯ: Обновление трансформации изображения
     * Применяет текущие значения flipped и rotation к изображению
     */
    function updateTransform() {
        let transform = '';
        if (flipped) transform += 'scaleX(-1) ';
        if (rotation) transform += `rotate(${rotation}deg)`;
        analysisImage.style.transform = transform || 'none';
    }

    /**
     * ФУНКЦИЯ: Обновление состояния кнопки отправки
     * Активирует/деактивирует кнопку в зависимости от заполнения поля возраста
     */
    function updateSendButtonState() {
        if (sendBtn && ageInput) {
            if (ageInput.value && ageInput.value.trim() !== '') {
                sendBtn.classList.remove('disabled');
            } else {
                sendBtn.classList.add('disabled');
            }
        }
    }

    /**
     * НАЗНАЧЕНИЕ ОБРАБОТЧИКОВ СОБЫТИЙ
     */
    console.log('Setting up analysis modal handlers');

    // Обработчик для кнопки "Провести анализ"
    if (doAnalysisBtn) {
        // Удаляем все предыдущие обработчики
        doAnalysisBtn.removeEventListener('click', openAnalysisModal);
        // Добавляем новый
        doAnalysisBtn.addEventListener('click', openAnalysisModal);
        console.log('Handler added to doAnalysisBtn');
    } else {
        console.error('doAnalysisBtn not found!');
    }

    // Закрытие по крестику
    if (closeAnalysisBtn) {
        closeAnalysisBtn.addEventListener('click', closeAnalysisModal);
    }

    // Закрытие по кнопке "Отмена"
    if (cancelAnalysis) {
        cancelAnalysis.addEventListener('click', closeAnalysisModal);
    }

    // Обработчик отражения
    if (flipBtn) {
        flipBtn.addEventListener('click', () => {
            flipped = !flipped;
            updateTransform();
        });
    }

    // Обработчик поворота
    if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
            rotation = (rotation + 90) % 360;
            updateTransform();
        });
    }

    // Обработчик ввода возраста
    if (ageInput) {
        ageInput.addEventListener('input', updateSendButtonState);
    }

    /**
     * ОБРАБОТЧИК: Отправка анализа
     * Собирает данные из всех полей и имитирует отправку
     */
    if (sendBtn) {
        sendBtn.addEventListener('click', () => {
            if (sendBtn.classList.contains('disabled')) return;
            
            const shotTypeSpan = shotType ? shotType.querySelector('span') : null;
            const diagnosisSpan = diagnosis ? diagnosis.querySelector('span') : null;
            
            const shotTypeValue = shotTypeSpan ? shotTypeSpan.textContent : 'не выбран';
            const diagnosisValue = diagnosisSpan ? diagnosisSpan.textContent : 'не выбран';
            const age = ageInput ? ageInput.value : '';
            const ageUnit = document.getElementById('ageUnit') ? document.getElementById('ageUnit').value : 'лет';
          
            closeAnalysisModal();
        });
    }

    // Закрытие по клику на оверлей (фон)
    if (analysisOverlay) {
        analysisOverlay.addEventListener('click', (e) => {
            if (e.target === analysisOverlay) {
                closeAnalysisModal();
            }
        });
    }

    /**
     * ГЛОБАЛЬНЫЙ ОБРАБОТЧИК: Закрытие по клавише Escape
     */
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && analysisOverlay && analysisOverlay.classList.contains('show')) {
            closeAnalysisModal();
        }
    });

    /**
     * ВЫПАДАЮЩЕЕ МЕНЮ: Тип снимка
     * Простая реализация с фиксированным меню
     */
    if (shotType) {
        const shotTypeMenu = document.getElementById('shotTypeMenu');
        if (shotTypeMenu) {
            // Открытие/закрытие меню
            shotType.addEventListener('click', () => {
                shotTypeMenu.style.display = shotTypeMenu.style.display === 'none' ? 'block' : 'none';
            });

            // Выбор опции
            shotTypeMenu.querySelectorAll('.form-select').forEach(item => {
                item.addEventListener('click', () => {
                    const span = shotType.querySelector('span');
                    if (span) span.textContent = item.textContent;
                    shotTypeMenu.style.display = 'none';
                });
            });
        }
    }

    /**
     * ВЫПАДАЮЩЕЕ МЕНЮ: Диагноз
     * Динамическое создание меню при клике
     */
    if (diagnosis) {
        const diagnosisOptions = ['Норма', 'Пневмония', 'Туберкулез', 'Перелом', 'Опухоль', 'Другое'];
        
        diagnosis.addEventListener('click', () => {
            // Удаляем предыдущее меню если было
            const oldMenu = document.getElementById('diagnosisMenu');
            if (oldMenu) oldMenu.remove();

            // Создаем новое меню
            const menu = document.createElement('div');
            menu.id = 'diagnosisMenu';
            menu.style.position = 'fixed';
            menu.style.background = 'var(--panel-dark)';
            menu.style.border = '1px solid var(--border)';
            menu.style.borderRadius = '4px';
            menu.style.zIndex = '2000';
            menu.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
            
            // Добавляем опции
            diagnosisOptions.forEach(opt => {
                const item = document.createElement('div');
                item.style.padding = '10px 12px';
                item.style.cursor = 'pointer';
                item.style.fontSize = '13px';
                item.style.borderBottom = '1px solid var(--border)';
                item.textContent = opt;
                
                // Подсветка при наведении
                item.addEventListener('mouseenter', () => {
                    item.style.background = 'var(--panel)';
                });
                
                item.addEventListener('mouseleave', () => {
                    item.style.background = '';
                });
                
                // Выбор опции
                item.addEventListener('click', () => {
                    const span = diagnosis.querySelector('span');
                    if (span) span.textContent = opt;
                    menu.remove();
                });
                
                menu.appendChild(item);
            });
            
            // Позиционируем меню под полем ввода
            const rect = diagnosis.getBoundingClientRect();
            menu.style.left = rect.left + 'px';
            menu.style.top = (rect.bottom) + 'px';
            menu.style.width = rect.width + 'px';
            
            document.body.appendChild(menu);
            
            // Закрытие по клику вне меню
            setTimeout(() => {
                function closeMenu(e) {
                    if (!menu.contains(e.target) && e.target !== diagnosis) {
                        if (menu.parentNode) menu.remove();
                        document.removeEventListener('click', closeMenu);
                    }
                }
                document.addEventListener('click', closeMenu);
            }, 0);
        });
    }
})();
// МОДУЛЬ УПРАВЛЕНИЯ ИЗОБРАЖЕНИЯМИ
(function() {
  /**
   * Отвечает за загрузку, отображение, управление и взаимодействие с изображениями
   */
  
  const app = document.getElementById('app');
  const fileInput = document.getElementById('fileInput');
  const fileInput2 = document.getElementById('fileInput2');
  const imageLayer = document.getElementById('imageLayer');
  const shotList = document.getElementById('shotList');
  const toggleGraph = document.getElementById('toggleGraph');
  const canvasArea = document.getElementById('canvasArea');
  const canvasInner = document.getElementById('canvasInner');
  const addLabel = document.getElementById('addLabel');
  const addLabel2 = document.getElementById('addLabel2');
  
  // Счетчик для генерации уникальных ID изображений
  let idCounter = 0;
  
  // Уровень z-index для управления порядком отображения (передний/задний план)
  let topZ = 10;
  
  // Хранилище всех загруженных изображений с их метаданными
  const images = {};
  
  // Текущее активное (выделенное) изображение
  let activeImage = null;

  /**
   * ФУНКЦИОНАЛ СОХРАНЕНИЯ ИЗОБРАЖЕНИЙ
   */
  
  // Кнопка сохранения
  const saveBtn = document.getElementById('saveBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', saveActiveImageWithDialog);
  }

  /**
   * ФУНКЦИЯ: Сохранение активного изображения с диалогом выбора места
   */
  async function saveActiveImageWithDialog() {
    if (!activeImage) {
      alert('Сначала выберите изображение');
      return;
    }
    
    const record = images[activeImage.dataset.id];
    if (!record) return;
    
    const img = record.imgElement;
    
    // Получаем ФИО из поля ввода
    const patientNameInput = document.getElementById('patientName');
    let patientName = patientNameInput.value.trim();
    
    // Если поле пустое, используем "Patient"
    if (!patientName) {
      patientName = 'Patient';
    }
    
    // Получаем расширение из оригинального имени файла
    const originalFileName = record.name;
    const fileExtension = originalFileName.includes('.') 
      ? originalFileName.substring(originalFileName.lastIndexOf('.'))
      : '.jpg';
    
    // Очищаем ФИО от недопустимых символов для имени файла
    const safePatientName = patientName
      .replace(/[^a-zа-яё0-9\s]/gi, '_')
      .replace(/\s+/g, '_')
      .substring(0, 100); // Ограничиваем длину
    
    // Формируем новое имя файла
    const newFileName = `${safePatientName}${fileExtension}`;
    
    try {
      // Получаем данные изображения
      const response = await fetch(img.src);
      const blob = await response.blob();
      
      // Используем современный API показа диалога сохранения
      if ('showSaveFilePicker' in window) {
        // Для современных браузеров (Chrome, Edge)
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: newFileName,
          types: [{
            description: 'Images',
            accept: {
              'image/*': ['.jpg', '.jpeg', '.png', '.gif']
            }
          }]
        });
        
        // Создаем поток для записи
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        
        showSaveFeedback('✓ Сохранено');
      } else {
        // Fallback для браузеров без поддержки showSaveFilePicker
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = newFileName; // Используем новое имя
        link.click();
        URL.revokeObjectURL(link.href);
        
        showSaveFeedback('✓ Сохранено (в папку Загрузки)');
      }
    } catch (err) {
      // Пользователь отменил сохранение или произошла ошибка
      if (err.name !== 'AbortError') {
        console.error('Ошибка при сохранении:', err);
        alert('Не удалось сохранить файл');
      }
    }
  }

  /**
   * ФУНКЦИЯ: Отображение временного сообщения об успешном сохранении
   */
  function showSaveFeedback(message) {
    const saveBtn = document.getElementById('saveBtn');
    if (!saveBtn) return;
    
    const originalText = saveBtn.textContent;
    saveBtn.textContent = message;
    saveBtn.style.background = 'rgba(67, 243, 196, 0.2)';
    saveBtn.style.color = '#43f3c4';
    saveBtn.style.borderColor = '#43f3c4';
    
    setTimeout(() => {
      saveBtn.textContent = originalText;
      saveBtn.style.background = '';
      saveBtn.style.color = '';
      saveBtn.style.borderColor = '';
    }, 2000);
  }


  /**
   * DRAG & DROP ЗАГРУЗКА ФАЙЛОВ
   */

  // Предотвращение стандартного поведения браузера для событий drag & drop
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    canvasArea.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Визуальная индикация при перетаскивании файлов
  ['dragenter', 'dragover'].forEach(eventName => {
    canvasArea.addEventListener(eventName, () => {
      canvasInner.style.border = '2px dashed #43f3c4';
      canvasInner.style.backgroundColor = 'rgba(67, 243, 196, 0.05)';
    });
  });

  // Сброс визуальной индикации
  ['dragleave', 'drop'].forEach(eventName => {
    canvasArea.addEventListener(eventName, () => {
      canvasInner.style.border = '1px solid rgba(0,0,0,0.12)';
      canvasInner.style.backgroundColor = 'transparent';
    });
  });

  // Обработка сброшенных файлов
  canvasArea.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = Array.from(dt.files || []);
    if (files.length) {
      files.forEach(file => handleFile(file));
    }
  });

  /**
   * ЗАГРУЗКА ЧЕРЕЗ КНОПКИ
   */
  
  fileInput.addEventListener('change', (ev) => {
    const files = Array.from(ev.target.files || []);
    if (!files.length) return;
    files.forEach(f => handleFile(f));
    fileInput.value = '';
  });
  
  fileInput2.addEventListener('change', (ev) => {
    const files = Array.from(ev.target.files || []);
    if (!files.length) return;
    files.forEach(f => handleFile(f));
    fileInput2.value = '';
  });

  /**
   * ОСНОВНАЯ ФУНКЦИЯ ОБРАБОТКИ ФАЙЛОВ
   */
  
  function handleFile(file) {
    const fileName = file.name || 'unknown';
    const lower = fileName.toLowerCase();
    const newId = 'img_' + (++idCounter);
    
    // Проверяем наличие расширения
    const hasExtension = fileName.includes('.');
    
    if (hasExtension && lower.endsWith('.dcm')) {
      // Явно указано .dcm расширение
      processDicomFile(file, newId, fileName);
    } else if (hasExtension && (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.gif'))) {
      // Явно указано расширение изображения
      processImageFile(file, newId, fileName);
    } else {
      // Файл без расширения или с неизвестным расширением
      // Пытаемся определить тип по содержимому
      detectFileType(file, newId, fileName);
    }
  }

  /**
   * ФУНКЦИЯ: Определение типа файла по содержимому (магические числа)
   */
  function detectFileType(file, newId, originalFileName) {
    const reader = new FileReader();
    
    // Читаем первые 132 байта для определения типа
    const blob = file.slice(0, 132);
    reader.onload = function(e) {
      const arr = new Uint8Array(e.target.result);
      
      // Проверяем на DICOM (начинается с "DICM" на позиции 128)
      if (arr.length >= 132) {
        const dicomHeader = String.fromCharCode.apply(null, arr.slice(128, 132));
        if (dicomHeader === 'DICM') {
          // Это DICOM файл
          processDicomFile(file, newId, originalFileName);
          return;
        }
      }
      
      // Проверяем на JPEG (начинается с FF D8)
      if (arr.length >= 2 && arr[0] === 0xFF && arr[1] === 0xD8) {
        processImageFile(file, newId, originalFileName);
        return;
      }
      
      // Проверяем на PNG (начинается с 89 50 4E 47)
      if (arr.length >= 8 && 
          arr[0] === 0x89 && arr[1] === 0x50 && 
          arr[2] === 0x4E && arr[3] === 0x47) {
        processImageFile(file, newId, originalFileName);
        return;
      }
      
      // Проверяем на GIF (начинается с GIF87a или GIF89a)
      if (arr.length >= 6 && 
          arr[0] === 0x47 && arr[1] === 0x49 && 
          arr[2] === 0x46 && (arr[3] === 0x38 || arr[4] === 0x39)) {
        processImageFile(file, newId, originalFileName);
        return;
      }
      
      // Если не удалось определить, пробуем как DICOM
      console.log('Не удалось определить тип файла, пробуем как DICOM');
      processDicomFile(file, newId, originalFileName);
    };
    
    reader.readAsArrayBuffer(blob);
  }

  /**
   * ОБРАБОТЧИКИ DICOM ФАЙЛОВ
   */
  
  function processDicomFile(file, newId, originalFileName) {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const arrayBuffer = e.target.result;
        const byteArray = new Uint8Array(arrayBuffer);
        const dataSet = dicomParser.parseDicom(byteArray);
        
        // Извлечение параметров DICOM
        const rows = dataSet.uint16('x00280010');
        const cols = dataSet.uint16('x00280011');
        const bitsAllocated = dataSet.uint16('x00280100') || 8;
        const photometric = (dataSet.string('x00280004') || 'MONOCHROME2').toUpperCase();
        const pixelElement = dataSet.elements.x7fe00010;
        
        if (!pixelElement) throw new Error('Нет PixelData в DICOM-файле');

        // Создание canvas для рендеринга DICOM
        let canvas = document.createElement('canvas');
        canvas.width = cols;
        canvas.height = rows;
        let ctx = canvas.getContext('2d');
        let imageData = ctx.createImageData(cols, rows);
        const nPixels = cols * rows;

        // Обработка 8-битных DICOM
        if (bitsAllocated === 8) {
          const pixels = new Uint8Array(dataSet.byteArray.buffer, pixelElement.dataOffset, pixelElement.length);
          for (let i = 0; i < nPixels; i++) {
            let v = pixels[i];
            if (photometric === 'MONOCHROME1') v = 255 - v;
            const idx = i * 4;
            imageData.data[idx] = v;
            imageData.data[idx+1] = v;
            imageData.data[idx+2] = v;
            imageData.data[idx+3] = 255;
          }
        } 
        // Обработка 16-битных DICOM (с нормализацией)
        else if (bitsAllocated === 16) {
          const byteOffset = pixelElement.dataOffset;
          const length = pixelElement.length;
          const uint16Count = length / 2;
          const ta = new Uint16Array(dataSet.byteArray.buffer, byteOffset, uint16Count);

          // Поиск мин/макс для нормализации
          let min = Number.POSITIVE_INFINITY, max = Number.NEGATIVE_INFINITY;
          for (let i = 0; i < uint16Count; i++) { 
            let v = ta[i]; 
            if (v < min) min = v; 
            if (v > max) max = v; 
          }
          if (min === max) { min = 0; max = 65535; }
          
          // Нормализация до 8-бит
          for (let i = 0; i < nPixels; i++) {
            let raw = ta[i];
            let v = Math.round((raw - min) / (max - min) * 255);
            if (v < 0) v = 0; 
            if (v > 255) v = 255;
            if (photometric === 'MONOCHROME1') v = 255 - v;
            const idx = i * 4;
            imageData.data[idx] = v;
            imageData.data[idx+1] = v;
            imageData.data[idx+2] = v;
            imageData.data[idx+3] = 255;
          }
        } else {
          throw new Error('Unsupported Bits Allocated: ' + bitsAllocated);
        }

        ctx.putImageData(imageData, 0, 0);
        const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
        
        // Добавляем .dcm к имени для отображения, но сохраняем оригинальное имя
        const displayName = originalFileName.includes('.') ? originalFileName : originalFileName + '.dcm';
        addImageToLayer(newId, displayName, jpegDataUrl);
      } catch (err) {
        console.error(err);
        alert('Ошибка чтения DICOM: ' + (err && err.message ? err.message : err));
      }
    };
    reader.readAsArrayBuffer(file);
  }

  /**
   * ОБРАБОТЧИКИ ОБЫЧНЫХ ИЗОБРАЖЕНИЙ (JPG, PNG, GIF)
   */
  
  function processImageFile(file, newId, originalFileName) {
    const url = URL.createObjectURL(file);
    
    // Добавляем расширение к имени, если его нет
    let displayName = originalFileName;
    if (!originalFileName.includes('.')) {
      // Определяем MIME тип для добавления правильного расширения
      if (file.type.includes('jpeg') || file.type.includes('jpg')) {
        displayName = originalFileName + '.jpg';
      } else if (file.type.includes('png')) {
        displayName = originalFileName + '.png';
      } else if (file.type.includes('gif')) {
        displayName = originalFileName + '.gif';
      } else {
        displayName = originalFileName + '.jpg'; // По умолчанию
      }
    }
    
    addImageToLayer(newId, displayName, url, true);
  }

  /**
   * ДОБАВЛЕНИЕ ИЗОБРАЖЕНИЯ В СЛОЙ И В СПИСОК
   */
  
  function addImageToLayer(id, name, src, isObjectUrl = false) {
    window.images = images; 
    
    // Создаем элемент изображения
    const img = document.createElement('img');
    img.className = 'layer-img';
    img.src = src;
    img.alt = name;
    
    img.setAttribute('data-id', id);
    img.style.position = 'absolute';
    img.style.cursor = 'move';
    img.style.zIndex = topZ++;
    img.style.transform = 'translate(-50%, -50%)';
    img.style.userSelect = 'none';
    img.style.pointerEvents = 'auto';
    img.draggable = false;

    // Добавляем в слой
    imageLayer.appendChild(img);

    // Ждем загрузки для позиционирования по центру с правильным масштабом
    img.onload = () => {
      positionImageInCenter(img);
    };

    // Если изображение уже загружено (из кэша)
    if (img.complete) {
      positionImageInCenter(img);
    }

    /**
     * СОЗДАНИЕ ЭЛЕМЕНТА В СПИСКЕ СНИМКОВ
     */
    const item = document.createElement('div');
    item.className = 'shot-item';
    item.setAttribute('data-id', id);

    const left = document.createElement('div');
    left.className = 'left';
    left.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" style="color:var(--muted)"><circle cx="11" cy="9" r="3" stroke="currentColor" stroke-width="1.2"/></svg>';
    const nameDiv = document.createElement('div');
    nameDiv.className = 'name';
    nameDiv.textContent = name;
    left.appendChild(nameDiv);

    // Кнопка удаления изображения
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'eye-btn';
    deleteBtn.title = 'Удалить';
    deleteBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><path d="M10 11v5M14 11v5"/></svg>';
    deleteBtn.style.opacity = '0.7';

    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteImage(id);
    });

    item.appendChild(left);
    item.appendChild(deleteBtn);
    shotList.prepend(item);

    // Клик на имени - выделить и поднять изображение
    left.addEventListener('click', () => {
      bringToFront(img);
    });

    // Сохраняем запись об изображении
    images[id] = { id, name, imgElement: img, listElement: item, isObjectUrl };

    // Добавляем функциональность перетаскивания и масштабирования
    makeDraggable(img);
    makeZoomable(img);
    
    // Клик на изображении - выделить и поднять
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      bringToFront(img);
    });
  }

  /**
   * ФУНКЦИЯ: Позиционирование изображения по центру контейнера с оптимальным масштабом
   */
  function positionImageInCenter(img) {
    const containerRect = imageLayer.getBoundingClientRect();
    const centerX = containerRect.width / 2;
    const centerY = containerRect.height / 2;
    
    img.style.left = centerX + 'px';
    img.style.top = centerY + 'px';
    
    // Рассчитываем масштаб, чтобы изображение занимало ~80% контейнера
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    const containerWidth = containerRect.width * 0.8;
    const containerHeight = containerRect.height * 0.8;
    
    let scale = 1;
    if (imgWidth > containerWidth || imgHeight > containerHeight) {
      scale = Math.min(containerWidth / imgWidth, containerHeight / imgHeight);
    } else {
      scale = Math.min(containerWidth / imgWidth, containerHeight / imgHeight, 1);
    }
    
    img.dataset.scale = scale.toString();
    img.style.transform = `translate(-50%, -50%) scale(${scale})`;
    img.dataset.cx = centerX.toString();
    img.dataset.cy = centerY.toString();
  }

  /**
   * ФУНКЦИЯ: Поднять изображение на передний план и выделить в списке
   */
  function bringToFront(img) {
    if (activeImage === img) return;
    activeImage = img;
    window.activeImage = img;
    imageLayer.appendChild(img);
    
    // Визуальное выделение в списке
    Object.values(images).forEach(rec => {
      if (rec.imgElement === img) {
        rec.listElement.style.background = 'rgba(67, 243, 196, 0.1)';
        rec.listElement.style.borderLeft = '2px solid #43f3c4';
      } else {
        rec.listElement.style.background = '';
        rec.listElement.style.borderLeft = 'none';
      }
    });
  }

  /**
   * ФУНКЦИЯ: Удаление изображения
   */
  function deleteImage(id) {
    const record = images[id];
    if (!record) return;
    
    if (record.isObjectUrl) {
      URL.revokeObjectURL(record.imgElement.src);
    }
    
    record.imgElement.remove();
    record.listElement.remove();
    
    if (activeImage === record.imgElement) {
      activeImage = null;
    }
    
    delete images[id];
  }

  /**
   * ГОРЯЧИЕ КЛАВИШИ
   */
  
  // Удаление по клавише Delete
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Delete' && activeImage) {
      e.preventDefault();
      const id = activeImage.getAttribute('data-id');
      if (id && confirm('Удалить изображение?')) {
        deleteImage(id);
      }
    }
  });

  /**
   * ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ
   */
  
  // Двойной клик - сброс масштаба и позиции
  imageLayer.addEventListener('dblclick', (e) => {
    const img = e.target.closest('.layer-img');
    if (!img) return;
    
    e.stopPropagation();
    positionImageInCenter(img);
  });

  // Очистка ObjectURL при выгрузке
  window.addEventListener('beforeunload', () => {
    for (let id in images) {
      if (images[id].isObjectUrl) {
        URL.revokeObjectURL(images[id].imgElement.src);
      }
    }
  });

  /**
   * ИНСТРУМЕНТЫ (левая панель)
   */
  
  // Активность инструментов
  const leftTools = document.getElementById('leftTools');
  leftTools.addEventListener('click', (e) => {
    let t = e.target;
    while (t && !t.classList.contains('tool')) t = t.parentElement;
    if (!t) return;
    [...leftTools.querySelectorAll('.tool')].forEach(n => n.classList.remove('active'));
    t.classList.add('active');
  });

  /**
   * ФУНКЦИОНАЛ ПЕРЕТАСКИВАНИЯ ИЗОБРАЖЕНИЙ
   */
  
  function makeDraggable(img) {
    let isDragging = false;
    let startX, startY;
    let startLeft, startTop;
    let hasMoved = false;

    img.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      
      bringToFront(img);
      
      isDragging = true;
      hasMoved = false;
      img.style.cursor = 'grabbing';
      img.style.transition = 'none';
      
      const left = parseFloat(img.style.left) || 0;
      const top = parseFloat(img.style.top) || 0;
      
      startLeft = left;
      startTop = top;
      startX = e.clientX;
      startY = e.clientY;
      
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });

    function onMouseMove(e) {
      if (!isDragging) return;
      e.preventDefault();
      e.stopPropagation();
      
      hasMoved = true;
      
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      
      const newLeft = startLeft + dx;
      const newTop = startTop + dy;
      
      // Ограничиваем перемещение в пределах контейнера
      const containerRect = imageLayer.getBoundingClientRect();
      
      const minLeft = 0;
      const maxLeft = containerRect.width;
      const minTop = 0;
      const maxTop = containerRect.height;
      
      img.style.left = Math.max(minLeft, Math.min(maxLeft, newLeft)) + 'px';
      img.style.top = Math.max(minTop, Math.min(maxTop, newTop)) + 'px';
      
      img.dataset.cx = parseFloat(img.style.left);
      img.dataset.cy = parseFloat(img.style.top);
    }

    function onMouseUp(e) {
      if (!isDragging) return;
      
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      
      img.style.cursor = 'move';
      img.style.transition = '';
      
      isDragging = false;
    }

    img.addEventListener('dragstart', (e) => {
      e.preventDefault();
      return false;
    });
  }

  /**
   * ФУНКЦИОНАЛ МАСШТАБИРОВАНИЯ (колесико мыши)
   */
  
  function makeZoomable(img) {
    img.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const currentScale = parseFloat(img.dataset.scale) || 1;
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = currentScale * delta;
      
      if (newScale < 0.1 || newScale > 5) return;
      
      const containerRect = imageLayer.getBoundingClientRect();
      const mouseX = e.clientX - containerRect.left;
      const mouseY = e.clientY - containerRect.top;
      
      const imgLeft = parseFloat(img.style.left) || containerRect.width / 2;
      const imgTop = parseFloat(img.style.top) || containerRect.height / 2;
      
      img.dataset.scale = newScale;
      img.style.transform = `translate(-50%, -50%) scale(${newScale})`;
      
      // Корректировка позиции для масштабирования относительно курсора
      const scaleFactor = newScale / currentScale;
      const dx = (mouseX - imgLeft) * (1 - scaleFactor);
      const dy = (mouseY - imgTop) * (1 - scaleFactor);
      
      const newLeft = imgLeft + dx;
      const newTop = imgTop + dy;
      
      // Ограничиваем позицию после масштабирования
      const minLeft = 0;
      const maxLeft = containerRect.width;
      const minTop = 0;
      const maxTop = containerRect.height;
      
      img.style.left = Math.max(minLeft, Math.min(maxLeft, newLeft)) + 'px';
      img.style.top = Math.max(minTop, Math.min(maxTop, newTop)) + 'px';
      
      img.dataset.cx = parseFloat(img.style.left);
      img.dataset.cy = parseFloat(img.style.top);
    }, { passive: false });
  }

  /**
   * АДАПТАЦИЯ ПРИ ИЗМЕНЕНИИ РАЗМЕРА ОКНА
   */
  
  window.addEventListener('resize', () => {
    Object.values(images).forEach(record => {
      const img = record.imgElement;
      const cx = parseFloat(img.dataset.cx);
      const cy = parseFloat(img.dataset.cy);
      const containerRect = imageLayer.getBoundingClientRect();
      
      if (!isNaN(cx) && !isNaN(cy)) {
        // Корректируем позицию, если она выходит за границы
        const newLeft = Math.max(0, Math.min(containerRect.width, cx));
        const newTop = Math.max(0, Math.min(containerRect.height, cy));
        
        img.style.left = newLeft + 'px';
        img.style.top = newTop + 'px';
        img.dataset.cx = newLeft;
        img.dataset.cy = newTop;
      }
    });
  });
})();
// МОДАЛЬНОЕ ОКНО ПРИВЕТСТВИЯ
(function() {
  // Получаем элементы модального окна
  const overlay = document.getElementById('welcomeOverlay');     
  const closeBtn = document.getElementById('closeWelcomeBtn');  
  const closeBtn2 = document.getElementById('closeWelcomeBtn2'); 
  const mainContent = document.querySelector('main') || document.body;
  let previouslyFocused = null; 
  /**
   * ФУНКЦИЯ: Открытие модального окна
   */
  function openModal() {
    previouslyFocused = document.activeElement; 
    overlay.classList.add('show');                
    overlay.setAttribute('aria-hidden', 'false'); 
    
    // Блокируем основной контент для взаимодействия
    if (mainContent) {
      mainContent.classList.add('main-content-disabled');
      mainContent.setAttribute('aria-hidden', 'true');
    }
    
    document.body.style.overflow = 'hidden'; 
  }

  /**
   * ФУНКЦИЯ: Закрытие модального окна
   */
  function closeModal() {
    overlay.classList.remove('show');            
    overlay.setAttribute('aria-hidden', 'true'); 
    
    // Разблокируем основной контент
    if (mainContent) {
      mainContent.classList.remove('main-content-disabled');
      mainContent.setAttribute('aria-hidden', 'false');
    }
    
    document.body.style.overflow = ''; 
    
    // Возвращаем фокус на предыдущий элемент
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus();
    }
  }

  // Закрыть при клике по затемненной области (не по самому окну)
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      closeModal();
    }
  });

  // Клик по крестикам
  closeBtn.addEventListener('click', closeModal);
  closeBtn2.addEventListener('click', closeModal);
  
  /**
   * ОБРАБОТЧИК: Клавиатурные события
   */
  window.addEventListener('keydown', function(e) {
    // Закрытие по Escape
    if (e.key === 'Escape' && overlay.classList.contains('show')) {
      closeModal();
    }
    
    // Trap focus внутри модального окна (ловушка фокуса для доступности)
    if (overlay.classList.contains('show') && e.key === 'Tab') {
      // Находим все фокусируемые элементы внутри модального окна
      const focusables = overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      
      const focusArray = Array.from(focusables);
      const idx = focusArray.indexOf(document.activeElement);
      let next;
    
      e.preventDefault();
      next.focus();
    }
  });

  // Автоматическое открытие при загрузке страницы (с небольшой задержкой)
  window.addEventListener('load', function() {
    setTimeout(openModal, 200);
  });
})();
// МОДУЛЬ ИНСТРУМЕНТОВ РИСОВАНИЯ НА ИЗОБРАЖЕНИИ
(function() {
  // ==================== СОСТОЯНИЕ ПРИЛОЖЕНИЯ ====================
  
  /** @type {string} Текущий активный инструмент (hand, points, text, angle, line, polyline, undo) */
  let currentTool = 'hand';
  
  /** @type {boolean} Флаг режима рисования (ожидание ввода нескольких точек) */
  let drawingMode = false;
  
  /** @type {Array<{x: number, y: number}>} Массив точек текущего рисуемого элемента */
  let currentPoints = [];
  
  /** @type {Array<Object>} Массив всех созданных элементов аннотаций */
  let elements = [];
  
  /** @type {number} Счетчик для генерации уникальных ID элементов */
  let elementIdCounter = 1000;
  
  /** @type {Object|null} Целевой элемент для контекстного меню */
  let contextMenuTarget = null;
  
  /** @type {string|null} ID текущего активного изображения */
  let currentImageId = null;
  
  /** @type {Array<Object>} История действий для отмены */
  let actionHistory = [];
  
  /** @type {number} Текущий индекс в истории */
  let historyIndex = -1;
  
  /** @type {HTMLElement} Контейнер для слоя изображений */
  const imageLayer = document.getElementById('imageLayer');
  
  /** @type {HTMLElement} Контейнер для левых инструментов */
  const leftTools = document.getElementById('leftTools');

  // ==================== ИНИЦИАЛИЗАЦИЯ ИНТЕРФЕЙСА ====================
  
  /**
   * Очищает панель инструментов и добавляет кнопки
   */
  if (leftTools) {
    leftTools.innerHTML = '';
    addToolButtons();
  }

  /**
   * Создает и добавляет кнопки инструментов в панель
   */
  function addToolButtons() {
    if (!leftTools) return;
    
    const tools = [
      {
        tool: 'hand',
        title: 'Перемещать изображение',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <path d="M12 3v14M8 7l4-4 4 4M8 17l4 4 4-4" stroke="#43f3c4" stroke-width="1.5" fill="none"/>
          <circle cx="12" cy="12" r="2" stroke="#43f3c4" stroke-width="1.5" fill="none"/>
        </svg>`
      },
      {
        tool: 'points',
        title: 'Поставить точку',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" fill="#43f3c4"/>
        </svg>`
      },
      {
        tool: 'text',
        title: 'Написать текст',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <text x="8" y="18" fill="#43f3c4" font-family="Arial" font-size="16" font-weight="bold">T</text>
        </svg>`
      },
      {
        tool: 'angle',
        title: 'Создать угол (3 точки)',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <path d="M4 20 L12 4 L20 20" stroke="#43f3c4" stroke-width="2" fill="none"/>
          <circle cx="12" cy="4" r="2.5" fill="#43f3c4"/>
          <circle cx="4" cy="20" r="2.5" fill="#43f3c4"/>
          <circle cx="20" cy="20" r="2.5" fill="#43f3c4"/>
        </svg>`
      },
      {
        tool: 'line',
        title: 'Нарисовать прямую (2 точки)',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <line x1="4" y1="18" x2="20" y2="6" stroke="#43f3c4" stroke-width="2.5"/>
          <circle cx="4" cy="18" r="2.5" fill="#43f3c4"/>
          <circle cx="20" cy="6" r="2.5" fill="#43f3c4"/>
        </svg>`
      },
      {
        tool: 'polyline',
        title: 'Ломаная из 4 точек',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <polyline points="4,18 8,6 12,14 16,8 20,16" stroke="#43f3c4" stroke-width="2" fill="none"/>
          <circle cx="4" cy="18" r="2.5" fill="#43f3c4"/>
          <circle cx="8" cy="6" r="2.5" fill="#43f3c4"/>
          <circle cx="12" cy="14" r="2.5" fill="#43f3c4"/>
          <circle cx="16" cy="8" r="2.5" fill="#43f3c4"/>
        </svg>`
      },
      {
        tool: 'undo',
        title: 'Отменить последнее действие',
        svg: `<svg width="24" height="24" viewBox="0 0 24 24">
          <path d="M4 10 L12 3 L12 7 C18 7 20 12 18 16 C16 20 10 20 7 17" stroke="#43f3c4" stroke-width="2" fill="none"/>
          <circle cx="4" cy="10" r="2.5" fill="#43f3c4"/>
        </svg>`
      }
    ];
    
    tools.forEach(t => {
      const toolDiv = document.createElement('div');
      toolDiv.className = 'tool' + (t.tool === 'hand' ? ' active' : '');
      toolDiv.setAttribute('data-tool', t.tool);
      toolDiv.setAttribute('title', t.title);
      toolDiv.innerHTML = t.svg;
      leftTools.appendChild(toolDiv);
    });
  }

  // ==================== УПРАВЛЕНИЕ ИСТОРИЕЙ ====================
  
  /**
   * Добавляет действие в историю для возможности отмены
   * @param {Object} action - Объект действия {type, element, ...}
   */
  function addToHistory(action) {
    // Удаляем все действия после текущего индекса
    if (historyIndex < actionHistory.length - 1) {
      actionHistory = actionHistory.slice(0, historyIndex + 1);
    }
    
    actionHistory.push(action);
    historyIndex = actionHistory.length - 1;
    
    // Ограничиваем историю 50 действиями
    if (actionHistory.length > 50) {
      actionHistory.shift();
      historyIndex--;
    }
    
    console.log('History added:', action.type, 'Index:', historyIndex);
  }

  /**
   * Отменяет последнее действие
   * @returns {boolean} - Успешность отмены
   */
  function undoLastAction() {
    if (historyIndex < 0 || actionHistory.length === 0) {
      console.log('Nothing to undo');
      return false;
    }
    
    const action = actionHistory[historyIndex];
    console.log('Undoing:', action.type);
    
    switch(action.type) {
      case 'add':
        // Удаляем добавленный элемент
        elements = elements.filter(e => e.id !== action.element.id);
        break;
        
      case 'delete':
        // Восстанавливаем удаленный элемент
        elements.push(action.element);
        break;
        
      case 'rename':
        // Восстанавливаем старое имя
        const element = elements.find(e => e.id === action.elementId);
        if (element) {
          element.name = action.oldName;
        }
        break;
        
      case 'clear':
        // Восстанавливаем все элементы
        elements = [...action.elements];
        break;
    }
    
    historyIndex--;
    redrawAll();
    saveElementsData();
    
    return true;
  }

  /**
   * Настраивает обработчик для кнопки отмены
   */
  function setupUndoHandler() {
    const undoBtn = document.querySelector('[data-tool="undo"]');
    if (undoBtn) {
      undoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        undoLastAction();
      });
    }
  }

  // ==================== УПРАВЛЕНИЕ СЛОЯМИ РИСОВАНИЯ ====================
  
  /**
   * Получает или создает контейнер для рисования для активного изображения
   * @returns {Object|null} Объект с элементами слоя рисования или null
   */
  function getDrawingLayer() {
    if (!window.activeImage) return null;
    
    // Получаем слой, в котором находится активное изображение
    const layer = window.activeImage.closest('.image-layer');
    if (!layer) return null;
    
    // Ищем существующий контейнер рисования в этом слое
    let drawingContainer = layer.querySelector('.drawing-container');
    
    if (!drawingContainer) {
      // Создаем новый контейнер
      drawingContainer = document.createElement('div');
      drawingContainer.className = 'drawing-container';
      
      // Основной canvas
      const drawingCanvas = document.createElement('canvas');
      drawingCanvas.className = 'drawing-canvas';
      
      // Временный canvas
      const tempCanvas = document.createElement('canvas');
      tempCanvas.className = 'temp-canvas';
      tempCanvas.style.display = 'none';
      
      drawingContainer.appendChild(drawingCanvas);
      drawingContainer.appendChild(tempCanvas);
      layer.appendChild(drawingContainer);
      
      // Устанавливаем размеры
      const rect = layer.getBoundingClientRect();
      drawingCanvas.width = rect.width;
      drawingCanvas.height = rect.height;
      tempCanvas.width = rect.width;
      tempCanvas.height = rect.height;
      
      // Убедимся, что canvas прозрачный
      const ctx = drawingCanvas.getContext('2d');
      ctx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    }
    
    return {
      layer: layer,
      container: drawingContainer,
      canvas: drawingContainer.querySelector('.drawing-canvas'),
      tempCanvas: drawingContainer.querySelector('.temp-canvas')
    };
  }

  /**
   * Получает контексты рисования для текущего слоя
   * @returns {Object} Объект с контекстами canvas
   */
  function getContexts() {
    const drawing = getDrawingLayer();
    if (!drawing) return { ctx: null, tempCtx: null };
    
    return {
      ctx: drawing.canvas.getContext('2d'),
      tempCtx: drawing.tempCanvas.getContext('2d'),
      layer: drawing.layer,
      canvas: drawing.canvas,
      tempCanvas: drawing.tempCanvas
    };
  }

  // ==================== УПРАВЛЕНИЕ ИНСТРУМЕНТАМИ ====================
  
  /**
   * Устанавливает активный инструмент
   * @param {string} tool - Название инструмента
   */
  function setTool(tool) {
    currentTool = tool;
    
    document.querySelectorAll('.tool').forEach(t => t.classList.remove('active'));
    const activeTool = document.querySelector(`[data-tool="${tool}"]`);
    if (activeTool) activeTool.classList.add('active');
    
    drawingMode = false;
    currentPoints = [];
    
    const contexts = getContexts();
    if (contexts.tempCtx && contexts.tempCanvas) {
      contexts.tempCtx.clearRect(0, 0, contexts.tempCanvas.width, contexts.tempCanvas.height);
      contexts.tempCanvas.style.display = 'none';
    }
    
    if (contexts.layer) {
      if (tool === 'hand') {
        contexts.layer.classList.remove('drawing-mode');
        enableImageDragging(true);
      } else {
        contexts.layer.classList.add('drawing-mode');
        enableImageDragging(false);
      }
    }
  }

  /**
   * Включает/отключает возможность перемещения изображений
   * @param {boolean} enable - true - включить, false - отключить
   */
  function enableImageDragging(enable) {
    const images = document.querySelectorAll('.layer-img');
    images.forEach(img => {
      if (enable) {
        img.style.pointerEvents = 'auto';
        img.style.cursor = 'move';
      } else {
        img.style.pointerEvents = 'none';
        img.style.cursor = 'default';
      }
    });
  }

  // ==================== ОБРАБОТЧИКИ СОБЫТИЙ ====================
  
  // Обработчики инструментов
  document.querySelectorAll('.tool').forEach(tool => {
    tool.addEventListener('click', (e) => {
      e.stopPropagation();
      
      const toolType = tool.dataset.tool;
      
      // Для кнопки отмены не меняем активный инструмент
      if (toolType === 'undo') return;
      
      setTool(toolType);
    });
  });

  // Настройка размеров canvas при изменении размера окна
  window.addEventListener('resize', () => {
    const drawing = getDrawingLayer();
    if (!drawing) return;
    
    const rect = drawing.layer.getBoundingClientRect();
    drawing.canvas.width = rect.width;
    drawing.canvas.height = rect.height;
    drawing.tempCanvas.width = rect.width;
    drawing.tempCanvas.height = rect.height;
    redrawAll();
  });

  /**
   * Получает координаты мыши относительно слоя изображения
   * @param {MouseEvent} e - Событие мыши
   * @returns {{x: number, y: number}} Координаты
   */
  function getMouseCoords(e) {
    const layer = window.activeImage ? window.activeImage.closest('.image-layer') : null;
    if (!layer) return { x: 0, y: 0 };
    
    const rect = layer.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  /**
   * Проверяет, находится ли точка внутри границ изображения
   * @param {number} x - Координата X
   * @param {number} y - Координата Y
   * @param {HTMLElement} img - Элемент изображения
   * @returns {boolean} true - точка внутри изображения
   */
  function isPointInImage(x, y, img) {
    if (!img) return false;
    
    const imgLeft = parseFloat(img.style.left) || 0;
    const imgTop = parseFloat(img.style.top) || 0;
    const scale = parseFloat(img.dataset.scale) || 1;
    const imgWidth = img.naturalWidth * scale;
    const imgHeight = img.naturalHeight * scale;
    
    return (x >= imgLeft - imgWidth/2 && 
            x <= imgLeft + imgWidth/2 && 
            y >= imgTop - imgHeight/2 && 
            y <= imgTop + imgHeight/2);
  }

  // Обработчик кликов мыши
  document.addEventListener('mousedown', (e) => {
    const target = e.target;
    if (!target.classList || !target.classList.contains('drawing-canvas')) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.activeImage) {
      alert('Сначала выберите изображение');
      return;
    }
    
    if (currentTool === 'hand') return;
    
    const coords = getMouseCoords(e);
    
    if (!isPointInImage(coords.x, coords.y, window.activeImage)) {
      return;
    }
    
    if (!currentImageId && window.activeImage) {
      currentImageId = window.activeImage.dataset.id;
    }
    
    if (e.button === 2) {
      if (currentTool === 'cursor') {
        showContextMenu(e);
      }
      return;
    }
    
    if (e.button === 0) {
      startDrawing(e);
    }
  });

  // Отключаем стандартное контекстное меню на canvas
  document.addEventListener('contextmenu', (e) => {
    if (e.target.classList && e.target.classList.contains('drawing-canvas')) {
      e.preventDefault();
    }
  });

  /**
   * Начинает процесс рисования
   * @param {MouseEvent} e - Событие мыши
   */
  function startDrawing(e) {
    const coords = getMouseCoords(e);
    
    switch(currentTool) {
      case 'points':
        addPoint(coords.x, coords.y);
        break;
      case 'text':
        showTextInput(coords.x, coords.y);
        break;
      case 'angle':
      case 'line':
      case 'polyline':
        if (!drawingMode) {
          drawingMode = true;
          currentPoints = [coords];
          
          const contexts = getContexts();
          if (contexts.tempCanvas) {
            contexts.tempCanvas.style.display = 'block';
          }
        } else {
          currentPoints.push(coords);
          
          if (currentTool === 'line' && currentPoints.length === 2) {
            finishDrawing();
          } else if (currentTool === 'angle' && currentPoints.length === 3) {
            finishDrawing();
          } else if (currentTool === 'polyline' && currentPoints.length === 4) {
            finishDrawing();
          }
        }
        break;
    }
  }

  // Обработчик движения мыши
  document.addEventListener('mousemove', (e) => {
    if (!drawingMode || !window.activeImage || currentTool === 'hand' || currentTool === 'cursor') return;
    if (!e.target.classList || !e.target.classList.contains('drawing-canvas')) return;
    
    const coords = getMouseCoords(e);
    drawTemp(coords);
  });

  /**
   * Рисует временные элементы (предпросмотр)
   * @param {{x: number, y: number}} mouseCoords - Текущие координаты мыши
   */
  function drawTemp(mouseCoords) {
    const contexts = getContexts();
    if (!contexts.tempCtx || !contexts.tempCanvas || currentPoints.length === 0) return;
    
    contexts.tempCtx.clearRect(0, 0, contexts.tempCanvas.width, contexts.tempCanvas.height);
    
    contexts.tempCtx.strokeStyle = '#43f3c4';
    contexts.tempCtx.lineWidth = 2;
    contexts.tempCtx.fillStyle = '#43f3c4';
    
    currentPoints.forEach((point, index) => {
      contexts.tempCtx.beginPath();
      contexts.tempCtx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
      contexts.tempCtx.fill();
      
      if (index > 0) {
        contexts.tempCtx.beginPath();
        contexts.tempCtx.moveTo(currentPoints[index-1].x, currentPoints[index-1].y);
        contexts.tempCtx.lineTo(point.x, point.y);
        contexts.tempCtx.stroke();
      }
    });
    
    if (currentPoints.length > 0) {
      contexts.tempCtx.beginPath();
      contexts.tempCtx.moveTo(currentPoints[currentPoints.length-1].x, currentPoints[currentPoints.length-1].y);
      contexts.tempCtx.lineTo(mouseCoords.x, mouseCoords.y);
      contexts.tempCtx.strokeStyle = 'rgba(67, 243, 196, 0.5)';
      contexts.tempCtx.stroke();
      
      contexts.tempCtx.beginPath();
      contexts.tempCtx.arc(mouseCoords.x, mouseCoords.y, 4, 0, 2 * Math.PI);
      contexts.tempCtx.fillStyle = 'rgba(67, 243, 196, 0.5)';
      contexts.tempCtx.fill();
    }
  }

  // ==================== СОЗДАНИЕ ЭЛЕМЕНТОВ ====================
  
  /**
   * Завершает рисование и создает элемент
   */
  function finishDrawing() {
    if (currentPoints.length < 2 || !currentImageId) return;
    
    let element = null;
    
    switch(currentTool) {
      case 'line':
        element = createLineElement(currentPoints[0], currentPoints[1]);
        break;
      case 'angle':
        if (currentPoints.length === 3) {
          element = createAngleElement(currentPoints[0], currentPoints[1], currentPoints[2]);
        }
        break;
      case 'polyline':
        if (currentPoints.length === 4) {
          element = createPolylineElement(currentPoints);
        }
        break;
    }
    
    if (element) {
      elements.push(element);
      
      // Добавляем в историю
      addToHistory({
        type: 'add',
        element: {...element}
      });
      
      redrawAll();
      saveElementsData();
    }
    
    drawingMode = false;
    currentPoints = [];
    
    const contexts = getContexts();
    if (contexts.tempCanvas) {
      contexts.tempCanvas.style.display = 'none';
      contexts.tempCtx.clearRect(0, 0, contexts.tempCanvas.width, contexts.tempCanvas.height);
    }
  }

  /**
   * Добавляет точку
   * @param {number} x - Координата X
   * @param {number} y - Координата Y
   */
  function addPoint(x, y) {
    if (!currentImageId && window.activeImage) {
      currentImageId = window.activeImage.dataset.id;
    }
    
    const point = {
      id: `element_${elementIdCounter++}`,
      type: 'point',
      x, y,
      name: '',
      color: '#43f3c4',
      size: 4,
      imageId: currentImageId
    };
    
    elements.push(point);
    
    // Добавляем в историю
    addToHistory({
      type: 'add',
      element: {...point}
    });
    
    redrawAll();
    saveElementsData();
  }

  /**
   * Показывает поле ввода для текста
   * @param {number} x - Координата X
   * @param {number} y - Координата Y
   */
  function showTextInput(x, y) {
    if (!currentImageId && window.activeImage) {
      currentImageId = window.activeImage.dataset.id;
    }
    
    const drawing = getDrawingLayer();
    if (!drawing) return;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.style.position = 'absolute';
    input.style.left = x + 'px';
    input.style.top = y + 'px';
    input.style.transform = 'translate(-50%, -50%)';
    input.style.background = '#2a2a2a';
    input.style.border = '2px solid #43f3c4';
    input.style.color = 'white';
    input.style.padding = '8px';
    input.style.borderRadius = '4px';
    input.style.zIndex = '2000';
    input.style.width = '200px';
    input.placeholder = 'Введите текст и нажмите Enter';
    
    drawing.container.appendChild(input);
    input.focus();
    
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const text = input.value.trim();
        if (text) {
          const textElement = {
            id: `element_${elementIdCounter++}`,
            type: 'text',
            x, y,
            text: text,
            color: '#43f3c4',
            fontSize: 16,
            imageId: currentImageId
          };
          elements.push(textElement);
          
          // Добавляем в историю
          addToHistory({
            type: 'add',
            element: {...textElement}
          });
          
          redrawAll();
          saveElementsData();
        }
        input.remove();
      } else if (e.key === 'Escape') {
        input.remove();
      }
    });
    
    input.addEventListener('blur', () => {
      input.remove();
    });
  }

  /**
   * Создает элемент линии
   * @param {{x: number, y: number}} p1 - Первая точка
   * @param {{x: number, y: number}} p2 - Вторая точка
   * @returns {Object} Элемент линии
   */
  function createLineElement(p1, p2) {
    return {
      id: `element_${elementIdCounter++}`,
      type: 'line',
      points: [p1, p2],
      name: '',
      color: '#43f3c4',
      width: 2,
      imageId: currentImageId
    };
  }

  /**
   * Создает элемент угла
   * @param {{x: number, y: number}} p1 - Первая точка
   * @param {{x: number, y: number}} p2 - Вторая точка (вершина)
   * @param {{x: number, y: number}} p3 - Третья точка
   * @returns {Object} Элемент угла
   */
  function createAngleElement(p1, p2, p3) {
    const angle = calculateAngle(p1, p2, p3);
    
    return {
      id: `element_${elementIdCounter++}`,
      type: 'angle',
      points: [p1, p2, p3],
      angle: angle,
      name: '',
      color: '#43f3c4',
      width: 2,
      imageId: currentImageId
    };
  }

  /**
   * Создает элемент ломаной линии
   * @param {Array<{x: number, y: number}>} points - Массив точек
   * @returns {Object} Элемент ломаной
   */
  function createPolylineElement(points) {
    return {
      id: `element_${elementIdCounter++}`,
      type: 'polyline',
      points: points,
      name: '',
      color: '#43f3c4',
      width: 2,
      imageId: currentImageId
    };
  }

  // ==================== ВЫЧИСЛЕНИЯ ====================
  
  /**
   * Вычисляет угол между тремя точками
   * @param {{x: number, y: number}} p1 - Первая точка
   * @param {{x: number, y: number}} p2 - Вторая точка (вершина)
   * @param {{x: number, y: number}} p3 - Третья точка
   * @returns {number} Угол в градусах
   */
  function calculateAngle(p1, p2, p3) {
    const a = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    const b = Math.sqrt(Math.pow(p2.x - p3.x, 2) + Math.pow(p2.y - p3.y, 2));
    const c = Math.sqrt(Math.pow(p3.x - p1.x, 2) + Math.pow(p3.y - p1.y, 2));
    
    const angle = Math.acos((a*a + b*b - c*c) / (2*a*b)) * 180 / Math.PI;
    return Math.round(angle * 10) / 10;
  }

  /**
   * Вычисляет длину отрезка
   * @param {{x: number, y: number}} p1 - Первая точка
   * @param {{x: number, y: number}} p2 - Вторая точка
   * @returns {number} Длина отрезка
   */
  function calculateLength(p1, p2) {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  }

  // ==================== ОТРИСОВКА ====================
  
  /**
   * Перерисовывает все элементы на canvas
   */
  function redrawAll() {
    const contexts = getContexts();
    if (!contexts.ctx || !contexts.canvas) return;
    
    contexts.ctx.clearRect(0, 0, contexts.canvas.width, contexts.canvas.height);
    
    elements.filter(el => el.imageId === currentImageId).forEach(element => {
      drawElement(element, contexts.ctx);
    });
  }

  /**
   * Рисует один элемент на canvas
   * @param {Object} element - Элемент для отрисовки
   * @param {CanvasRenderingContext2D} ctx - Контекст рисования
   */
  function drawElement(element, ctx) {
    ctx.strokeStyle = element.color || '#43f3c4';
    ctx.fillStyle = element.color || '#43f3c4';
    ctx.lineWidth = element.width || 2;
    ctx.font = '14px Arial';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    switch(element.type) {
      case 'point':
        ctx.beginPath();
        ctx.arc(element.x, element.y, element.size || 4, 0, 2 * Math.PI);
        ctx.fill();
        if (element.name) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'white';
          ctx.fillText(element.name, element.x + 10, element.y - 10);
        }
        break;
        
      case 'line':
        ctx.beginPath();
        ctx.moveTo(element.points[0].x, element.points[0].y);
        ctx.lineTo(element.points[1].x, element.points[1].y);
        ctx.stroke();
        
        const length = Math.round(calculateLength(element.points[0], element.points[1]));
        const midX = (element.points[0].x + element.points[1].x) / 2;
        const midY = (element.points[0].y + element.points[1].y) / 2;
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.fillText(`${length}px`, midX + 10, midY - 10);
        
        if (element.name) {
          ctx.fillText(element.name, midX, midY - 25);
        }
        break;
        
      case 'angle':
        ctx.beginPath();
        ctx.moveTo(element.points[0].x, element.points[0].y);
        ctx.lineTo(element.points[1].x, element.points[1].y);
        ctx.lineTo(element.points[2].x, element.points[2].y);
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.fillText(`${element.angle}°`, element.points[1].x + 10, element.points[1].y - 10);
        
        if (element.name) {
          ctx.fillText(element.name, element.points[1].x + 10, element.points[1].y - 30);
        }
        break;
        
      case 'polyline':
        ctx.beginPath();
        ctx.moveTo(element.points[0].x, element.points[0].y);
        for (let i = 1; i < element.points.length; i++) {
          ctx.lineTo(element.points[i].x, element.points[i].y);
        }
        ctx.stroke();
        
        let totalLength = 0;
        for (let i = 1; i < element.points.length; i++) {
          totalLength += calculateLength(element.points[i-1], element.points[i]);
        }
        
        const lastPoint = element.points[element.points.length-1];
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.fillText(`L: ${Math.round(totalLength)}px`, lastPoint.x + 10, lastPoint.y - 10);
        
        if (element.name) {
          ctx.fillText(element.name, lastPoint.x + 10, lastPoint.y - 30);
        }
        break;
        
      case 'text':
        ctx.shadowBlur = 0;
        ctx.fillStyle = element.color || '#43f3c4';
        ctx.font = `${element.fontSize || 16}px Arial`;
        ctx.fillText(element.text, element.x, element.y);
        break;
    }
    
    ctx.shadowBlur = 4;
  }

  // ==================== КОНТЕКСТНОЕ МЕНЮ ====================
  
  /**
   * Показывает контекстное меню для элемента
   * @param {MouseEvent} e - Событие мыши
   */
  function showContextMenu(e) {
    e.preventDefault();
    
    const coords = getMouseCoords(e);
    const clickedElement = findElementAt(coords.x, coords.y);
    
    if (!clickedElement) return;
    
    contextMenuTarget = clickedElement;
    
    const menu = document.createElement('div');
    menu.style.position = 'fixed';
    menu.style.left = e.clientX + 'px';
    menu.style.top = e.clientY + 'px';
    menu.style.background = '#2a2a2a';
    menu.style.border = '1px solid #444';
    menu.style.borderRadius = '4px';
    menu.style.padding = '4px 0';
    menu.style.zIndex = '10000';
    menu.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
    
    const menuItems = [
      { label: 'Удалить', action: 'delete' },
      { label: 'Назвать', action: 'rename' }
    ];
    
    menuItems.forEach(item => {
      const menuItem = document.createElement('div');
      menuItem.textContent = item.label;
      menuItem.style.padding = '8px 16px';
      menuItem.style.cursor = 'pointer';
      menuItem.style.color = '#ddd';
      
      menuItem.addEventListener('mouseenter', () => {
        menuItem.style.background = '#3a3a3a';
      });
      
      menuItem.addEventListener('mouseleave', () => {
        menuItem.style.background = '';
      });
      
      menuItem.addEventListener('click', () => {
        handleContextMenuAction(item.action);
        menu.remove();
      });
      
      menu.appendChild(menuItem);
    });
    
    document.body.appendChild(menu);
    
    setTimeout(() => {
      function closeMenu(e) {
        if (!menu.contains(e.target)) {
          menu.remove();
          document.removeEventListener('click', closeMenu);
        }
      }
      document.addEventListener('click', closeMenu);
    }, 0);
  }

  /**
   * Находит элемент по координатам
   * @param {number} x - Координата X
   * @param {number} y - Координата Y
   * @returns {Object|null} Найденный элемент или null
   */
  function findElementAt(x, y) {
    const currentElements = elements.filter(el => el.imageId === currentImageId);
    
    for (let i = currentElements.length - 1; i >= 0; i--) {
      const element = currentElements[i];
      
      switch(element.type) {
        case 'point':
          const dist = Math.sqrt(Math.pow(element.x - x, 2) + Math.pow(element.y - y, 2));
          if (dist < 10) return element;
          break;
          
        case 'line':
        case 'angle':
        case 'polyline':
          for (let j = 0; j < element.points.length; j++) {
            const point = element.points[j];
            const dist = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
            if (dist < 10) return element;
          }
          break;
          
        case 'text':
          const textWidth = element.text.length * 8;
          if (x >= element.x && x <= element.x + textWidth &&
              y >= element.y - 16 && y <= element.y) {
            return element;
          }
          break;
      }
    }
    
    return null;
  }

  /**
   * Обрабатывает действия из контекстного меню
   * @param {string} action - Действие ('delete' или 'rename')
   */
  function handleContextMenuAction(action) {
    if (!contextMenuTarget) return;
    
    switch(action) {
      case 'delete':
        // Сохраняем для истории
        addToHistory({
          type: 'delete',
          element: {...contextMenuTarget}
        });
        
        elements = elements.filter(e => e.id !== contextMenuTarget.id);
        break;
        
      case 'rename':
        const oldName = contextMenuTarget.name || '';
        const newName = prompt('Введите название:', oldName);
        if (newName !== null) {
          // Сохраняем в историю
          addToHistory({
            type: 'rename',
            elementId: contextMenuTarget.id,
            oldName: oldName,
            newName: newName
          });
          
          contextMenuTarget.name = newName;
        }
        break;
    }
    
    contextMenuTarget = null;
    redrawAll();
    saveElementsData();
  }

  // ==================== СОХРАНЕНИЕ И ЗАГРУЗКА ====================
  
  /**
   * Сохраняет данные элементов в localStorage
   */
  function saveElementsData() {
    if (!currentImageId) return;
    
    const allElementsData = {};
    
    elements.forEach(el => {
      if (!allElementsData[el.imageId]) {
        allElementsData[el.imageId] = [];
      }
      allElementsData[el.imageId].push(el);
    });
    
    localStorage.setItem('allDrawingElements', JSON.stringify({
      elements: allElementsData,
      timestamp: new Date().toISOString()
    }));
  }

  /**
   * Загружает данные элементов для конкретного изображения
   * @param {string} imageId - ID изображения
   */
  function loadElementsData(imageId) {
    if (!imageId) return;
    
    currentImageId = imageId;
    
    const saved = localStorage.getItem('allDrawingElements');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        const allElements = data.elements || {};
        elements = allElements[imageId] || [];
      } catch (e) {
        console.error('Ошибка загрузки элементов:', e);
        elements = [];
      }
    } else {
      elements = [];
    }
    
    redrawAll();
  }

  // ==================== ИНТЕГРАЦИЯ С ОСНОВНЫМ МОДУЛЕМ ====================
  
  // Перехватываем bringToFront для загрузки элементов при смене изображения
  const originalBringToFront = window.bringToFront;
  if (originalBringToFront) {
    window.bringToFront = function(img) {
      originalBringToFront(img);
      if (img && img.dataset && img.dataset.id) {
        loadElementsData(img.dataset.id);
      }
    };
  }

  // ==================== ИНИЦИАЛИЗАЦИЯ ====================
  
  setTimeout(() => {
    setTool('hand');
    setupUndoHandler();
    
    if (window.activeImage && window.activeImage.dataset && window.activeImage.dataset.id) {
      loadElementsData(window.activeImage.dataset.id);
    }
  }, 200);
})();