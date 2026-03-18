(function() {
    // JavaScript для модального окна анализа
document.addEventListener('DOMContentLoaded', function() {
  // Работа с кастомными селектами
  const setupCustomSelect = (triggerId, optionsId, selectedId, callback) => {
    const trigger = document.getElementById(triggerId);
    const options = document.getElementById(optionsId);
    const selectedSpan = document.getElementById(selectedId);
    const customSelect = trigger.closest('.custom-select');
    
    if (!trigger || !options || !selectedSpan) return;
    
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      customSelect.classList.toggle('open');
    });
    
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
        
        // Активируем кнопку отправки
        checkFormCompletion();
      });
    });
  };
  
  // Настройка селектов
  setupCustomSelect('shotTypeTrigger', 'shotTypeOptions', 'selectedShotType', (value, text) => {
    console.log('Выбран тип снимка:', value);
  });
  
  setupCustomSelect('diagnosisTrigger', 'diagnosisOptions', 'selectedDiagnosis', (value, text) => {
    console.log('Выбран диагноз:', value);
  });
  
  // Закрытие селектов при клике вне
  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select.open').forEach(select => {
      select.classList.remove('open');
    });
  });
  
  // Поворот и отражение изображения
  let rotation = 0;
  let flipped = false;
  
  document.getElementById('rotateBtn').addEventListener('click', () => {
    const img = document.getElementById('analysisImage');
    rotation = (rotation + 90) % 360;
    updateImageTransform(img);
  });
  
  document.getElementById('flipBtn').addEventListener('click', () => {
    const img = document.getElementById('analysisImage');
    flipped = !flipped;
    updateImageTransform(img);
  });
  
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
  
  // Проверка заполнения формы
  function checkFormCompletion() {
    const shotType = document.getElementById('selectedShotType').textContent;
    const diagnosis = document.getElementById('selectedDiagnosis').textContent;
    const age = document.getElementById('patientAge').value;
    const sendBtn = document.getElementById('sendAnalysis');
    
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
  
  // Отмена
  document.getElementById('cancelAnalysis').addEventListener('click', () => {
    document.getElementById('analysisOverlay').classList.remove('show');
  });
  
  // Функция для открытия модального окна с выбранным изображением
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
    
    // Сбрасываем трансформации
    rotation = 0;
    flipped = false;
    analysisImg.style.transform = '';
    
    overlay.classList.add('show');
  };
});
    window.images = {};
  window.activeImage = null;
  
  const app = document.getElementById('app');
  // Проверяем, существует ли уже обработчик
  if (window.analysisModalInitialized) return;
  window.analysisModalInitialized = true;
  // Получаем элементы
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


  let flipped = false;
  let rotation = 0;
  let currentAnalysisImage = null;

  // Функция для получения активного изображения из глобальной области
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

  // Функция для получения images из глобальной области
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

  // Функция открытия модального окна
  function openAnalysisModal() {
    console.log('openAnalysisModal called');
    
    const activeImg = getActiveImage();
    const imagesMap = getImages();
    
    // Проверяем, выбрано ли изображение
    if (!activeImg) {
      alert('Сначала выберите изображение для анализа');
      return;
    }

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

    // Сбрасываем поля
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

  // Функция закрытия
  function closeAnalysisModal() {
    analysisOverlay.classList.remove('show');
    analysisOverlay.setAttribute('aria-hidden', 'true');
    
    // Разблокируем основной контент
    document.body.classList.remove('main-content-disabled');
    document.body.style.overflow = '';
  }

  // Обновление трансформации изображения
  function updateTransform() {
    let transform = '';
    if (flipped) transform += 'scaleX(-1) ';
    if (rotation) transform += `rotate(${rotation}deg)`;
    analysisImage.style.transform = transform || 'none';
  }

  // Обновление состояния кнопки отправки
  function updateSendButtonState() {
    if (sendBtn && ageInput) {
      if (ageInput.value && ageInput.value.trim() !== '') {
        sendBtn.classList.remove('disabled');
      } else {
        sendBtn.classList.add('disabled');
      }
    }
  }

  // НАЗНАЧАЕМ ОБРАБОТЧИКИ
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

  // Обработчик отправки анализа
  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      if (sendBtn.classList.contains('disabled')) return;
      
      const shotTypeSpan = shotType ? shotType.querySelector('span') : null;
      const diagnosisSpan = diagnosis ? diagnosis.querySelector('span') : null;
      
      const shotTypeValue = shotTypeSpan ? shotTypeSpan.textContent : 'не выбран';
      const diagnosisValue = diagnosisSpan ? diagnosisSpan.textContent : 'не выбран';
      const age = ageInput ? ageInput.value : '';
      const ageUnit = document.getElementById('ageUnit') ? document.getElementById('ageUnit').value : 'лет';
      
      alert(`Анализ отправлен!\n\nТип снимка: ${shotTypeValue}\nДиагноз: ${diagnosisValue}\nВозраст: ${age} ${ageUnit}`);
      closeAnalysisModal();
    });
  }

  // Закрытие по клику на оверлей
  if (analysisOverlay) {
    analysisOverlay.addEventListener('click', (e) => {
      if (e.target === analysisOverlay) {
        closeAnalysisModal();
      }
    });
  }

  // Закрытие по Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && analysisOverlay && analysisOverlay.classList.contains('show')) {
      closeAnalysisModal();
    }
  });

  // Простой обработчик для выпадающего списка типа снимка
  if (shotType) {
    const shotTypeMenu = document.getElementById('shotTypeMenu');
    if (shotTypeMenu) {
      shotType.addEventListener('click', () => {
        shotTypeMenu.style.display = shotTypeMenu.style.display === 'none' ? 'block' : 'none';
      });

      shotTypeMenu.querySelectorAll('.form-select').forEach(item => {
        item.addEventListener('click', () => {
          const span = shotType.querySelector('span');
          if (span) span.textContent = item.textContent;
          shotTypeMenu.style.display = 'none';
        });
      });
    }
  }

  // Выпадающий список для диагноза
  if (diagnosis) {
    const diagnosisOptions = ['Норма', 'Пневмония', 'Туберкулез', 'Перелом', 'Опухоль', 'Другое'];
    
    diagnosis.addEventListener('click', () => {
      // Удаляем предыдущее меню если было
      const oldMenu = document.getElementById('diagnosisMenu');
      if (oldMenu) oldMenu.remove();

      const menu = document.createElement('div');
      menu.id = 'diagnosisMenu';
      menu.style.position = 'fixed';
      menu.style.background = 'var(--panel-dark)';
      menu.style.border = '1px solid var(--border)';
      menu.style.borderRadius = '4px';
      menu.style.zIndex = '2000';
      menu.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
      
      diagnosisOptions.forEach(opt => {
        const item = document.createElement('div');
        item.style.padding = '10px 12px';
        item.style.cursor = 'pointer';
        item.style.fontSize = '13px';
        item.style.borderBottom = '1px solid var(--border)';
        item.textContent = opt;
        
        item.addEventListener('mouseenter', () => {
          item.style.background = 'var(--panel)';
        });
        
        item.addEventListener('mouseleave', () => {
          item.style.background = '';
        });
        
        item.addEventListener('click', () => {
          const span = diagnosis.querySelector('span');
          if (span) span.textContent = opt;
          menu.remove();
        });
        
        menu.appendChild(item);
      });
      
      // Позиционируем меню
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
    (function() {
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
  let idCounter = 0;
  let topZ = 10;
  const images = {};
  let activeImage = null;
// Добавьте после объявления переменных:
const saveBtn = document.getElementById('saveBtn');
if (saveBtn) {
  saveBtn.addEventListener('click', saveActiveImageWithDialog);
}
// Функция для сохранения активного изображения с выбором места
// Функция для сохранения активного изображения с выбором места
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
    
    // Создаем объект File
    const file = new File([blob], newFileName, { type: blob.type });
    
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
  // Toggle graph visibility
  toggleGraph.addEventListener('click', () => {
    app.classList.toggle('canvas-collapsed');
    toggleGraph.textContent = app.classList.contains('canvas-collapsed') ? 'Показать графику' : 'Скрыть графику';
  });

  // Drag & drop загрузка файлов
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    canvasArea.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    canvasArea.addEventListener(eventName, () => {
      canvasInner.style.border = '2px dashed #43f3c4';
      canvasInner.style.backgroundColor = 'rgba(67, 243, 196, 0.05)';
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    canvasArea.addEventListener(eventName, () => {
      canvasInner.style.border = '1px solid rgba(0,0,0,0.12)';
      canvasInner.style.backgroundColor = 'transparent';
    });
  });

  canvasArea.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = Array.from(dt.files || []);
    if (files.length) {
      files.forEach(file => handleFile(file));
    }
  });

  // Загрузка через кнопку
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
  function handleFile(file) {
    const lower = (file.name || '').toLowerCase();
    const newId = 'img_' + (++idCounter);
    
    if (lower.endsWith('.dcm')) {
      // DICOM parsing
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const arrayBuffer = e.target.result;
          const byteArray = new Uint8Array(arrayBuffer);
          const dataSet = dicomParser.parseDicom(byteArray);
          const rows = dataSet.uint16('x00280010');
          const cols = dataSet.uint16('x00280011');
          const bitsAllocated = dataSet.uint16('x00280100') || 8;
          const photometric = (dataSet.string('x00280004') || 'MONOCHROME2').toUpperCase();
          const pixelElement = dataSet.elements.x7fe00010;
          
          if (!pixelElement) throw new Error('Нет PixelData в DICOM-файле');

          let canvas = document.createElement('canvas');
          canvas.width = cols;
          canvas.height = rows;
          let ctx = canvas.getContext('2d');
          let imageData = ctx.createImageData(cols, rows);
          const nPixels = cols * rows;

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
          } else if (bitsAllocated === 16) {
            const byteOffset = pixelElement.dataOffset;
            const length = pixelElement.length;
            const uint16Count = length / 2;
            const ta = new Uint16Array(dataSet.byteArray.buffer, byteOffset, uint16Count);

            let min = Number.POSITIVE_INFINITY, max = Number.NEGATIVE_INFINITY;
            for (let i = 0; i < uint16Count; i++) { 
              let v = ta[i]; 
              if (v < min) min = v; 
              if (v > max) max = v; 
            }
            if (min === max) { min = 0; max = 65535; }
            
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
          addImageToLayer(newId, file.name, jpegDataUrl);
        } catch (err) {
          console.error(err);
          alert('Ошибка чтения DICOM: ' + (err && err.message ? err.message : err));
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const url = URL.createObjectURL(file);
      addImageToLayer(newId, file.name, url, true);
    }
  }

  function addImageToLayer(id, name, src, isObjectUrl = false) {
    window.images = images; 
    // Создаем изображение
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

    // Добавляем в список снимков с кнопкой удаления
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

    // Кнопка удаления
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

  function bringToFront(img) {
    if (activeImage === img) return;
    activeImage = img;
    window.activeImage = img;
    imageLayer.appendChild(img);
    img.style.zIndex = topZ++;
    
    // Визуальное выделение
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

  // Активность инструментов
  const leftTools = document.getElementById('leftTools');
  leftTools.addEventListener('click', (e) => {
    let t = e.target;
    while (t && !t.classList.contains('tool')) t = t.parentElement;
    if (!t) return;
    [...leftTools.querySelectorAll('.tool')].forEach(n => n.classList.remove('active'));
    t.classList.add('active');
  });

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
      
      // Минимальные и максимальные координаты (с учетом масштаба)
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

  // Обновление позиций при изменении размера окна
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

(function() {
  const overlay = document.getElementById('welcomeOverlay');
  const closeBtn = document.getElementById('closeWelcomeBtn');
const closeBtn2 = document.getElementById('closeWelcomeBtn2');
  const mainContent = document.querySelector('main') || document.body; // или другой основной контейнер
  let previouslyFocused = null;

  function openModal() {
    previouslyFocused = document.activeElement;
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
    
    // Блокируем основной контент
    if (mainContent) {
      mainContent.classList.add('main-content-disabled');
      mainContent.setAttribute('aria-hidden', 'true');
    }
    
    document.body.style.overflow = 'hidden'; // запрет прокрутки фона// ставим фокус на кнопку закрытия
  }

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

  // Закрыть при клике по затемненной области
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      closeModal();
    }
  });

  // Клик по крестику
  closeBtn.addEventListener('click', closeModal);
  closeBtn2.addEventListener('click', closeModal);
  // Esc закрывает окно
  window.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && overlay.classList.contains('show')) {
      closeModal();
    }
    
    // Trap focus внутри модального окна
    if (overlay.classList.contains('show') && e.key === 'Tab') {
      const focusables = overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      
      const focusArray = Array.from(focusables);
      const idx = focusArray.indexOf(document.activeElement);
      let next;
      
      if (e.shiftKey) {
        next = (idx <= 0) ? focusArray[focusArray.length - 1] : focusArray[idx - 1];
      } else {
        next = (idx === focusArray.length - 1) ? focusArray[0] : focusArray[idx + 1];
      }
      
      e.preventDefault();
      next.focus();
    }
  });

  // Автоматическое открытие при загрузке страницы
  window.addEventListener('load', function() {
    setTimeout(openModal, 200);
  });
})();
const mainContent = document.querySelector('main') || document.body;
let saveFolderPath = '';
let currentPatientName = '';
// Функция для обновления заголовка с ФИО пациента
function updatePatientHeader(name) {
  const headerDiv = document.querySelector('.header div:first-child');
  if (headerDiv) {
    headerDiv.textContent = `Пациент - ${name}`;
  }
}

// Загружаем последнее использованное имя из localStorage
const lastPatientName = localStorage.getItem('lastPatientName');
if (lastPatientName) {
  document.getElementById('patientName').value = lastPatientName;
  updatePatientHeader(lastPatientName);
}

// Сохраняем имя при вводе
document.getElementById('patientName').addEventListener('input', (e) => {
  const name = e.target.value.trim();
  if (name) {
    localStorage.setItem('lastPatientName', name);
    updatePatientHeader(name);
  }
});

//ОТПРАВКА ФООРМЫ
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("analysisForm");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const shotType = document.querySelector("#selectedShotType")?.textContent.trim();
    const diagnosis = document.querySelector("#selectedDiagnosis")?.textContent.trim();
    const age = document.getElementById("patientAge")?.value;
    const ageUnit = document.getElementById("ageUnit")?.value;
    const imageName = document.getElementById("selectedImageName")?.textContent.trim();

    if (!imageName || imageName === "Не выбран") {
      alert("Выберите снимок");
      return;
    }

    if (!shotType || shotType === "Выберите тип") {
      alert("Выберите тип снимка");
      return;
    }

    if (!diagnosis || diagnosis === "Выберите диагноз") {
      alert("Выберите диагноз");
      return;
    }

    if (!age) {
      alert("Введите возраст");
      return;
    }

    const data = { shotType, diagnosis, age, ageUnit, imageName };

    console.log("Отправка:", data);

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Отправка...";

    try {
      // 🔥 получаем текущее изображение (ВАЖНО!)
      let file = null;

      if (window.activeImage) {
        const img = window.activeImage;

        // превращаем картинку в файл
        const response = await fetch(img.src);
        const blob = await response.blob();
        file = new File([blob], imageName || "image.jpg", { type: blob.type });
      }

      // ❗ проверка
      if (!file) {
        alert("Ошибка: изображение не найдено");
        return;
      }

      // 📦 создаём FormData
      const formData = new FormData();
      formData.append("file", file);
      formData.append("scan_type", shotType);
      formData.append("diagnosis_type", diagnosis);
      formData.append("age", age);
      formData.append("age_unit", ageUnit);

      // 🚀 отправка на FastAPI
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("Ошибка сервера");
      }

      const result = await response.json();

      console.log("Ответ сервера:", result);

      alert("✅ Анализ завершён");

      form.reset();
      document.getElementById("selectedShotType").textContent = "Выберите тип";
      document.getElementById("selectedDiagnosis").textContent = "Выберите диагноз";
      document.getElementById("selectedImageName").textContent = "Не выбран";

    } catch (err) {
      console.error(err);
      alert("❌ Ошибка отправки");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Отправить на анализ";
    }
  });
});