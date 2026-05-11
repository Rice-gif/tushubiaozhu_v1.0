const appData = {
    pendingBooks: [
        { id: 1, title: '红楼梦 - 第3章', content: '黛玉方进入房时，只见两个人搀着一位鬓发如银的老母迎上来，黛玉便知是他外祖母。方欲拜见时，早被他外祖母一把搂入怀中，心肝儿肉叫着大哭起来。当下地下侍立之人，无不掩面涕泣，黛玉也哭个不住。一时众人慢慢解劝住了，黛玉方拜见了外祖母。\n\n当下贾母一一指与黛玉："这是你大舅母；这是你二舅母；这是你先珠大哥的媳妇珠大嫂子。"黛玉一一拜见。', annotations: [] },
        { id: 2, title: '西游记 - 第5章', content: '那猴在山中，却会行走跳跃，食草木，饮涧泉，采山花，觅树果；与狼虫为伴，虎豹为群，獐鹿为友，猕猿为亲；夜宿石崖之下，朝游峰洞之中。真是"山中无甲子，寒尽不知年"。', annotations: [] },
        { id: 3, title: '水浒传 - 第10章', content: '话说林冲打一看时，只见那汉子头戴一顶范阳毡笠，上撒着一托红缨；穿一领白缎子征衫，系一条纵线绦；下面青白间道行缠，抓着裤子口，獐皮袜，带毛牛膀靴；跨口腰刀，提条朴刀；生得七尺五六身材，面皮上老大一搭青记，腮边微露些少赤须。', annotations: [] }
    ],
    completedBooks: [
        { id: 4, title: '三国演义 - 第2章', content: '话说天下大势，分久必合，合久必分。周末七国分争，并入于秦。及秦灭之后，楚、汉分争，又并入于汉。汉朝自高祖斩白蛇而起义，一统天下，后来光武中兴，传至献帝，遂分为三国。', annotations: [] }
    ],
    currentIndex: 0,
    currentBookType: 'pending',
    tagCategories: [
        { id: 1, name: '人物类', tags: ['人物', '身份', '关系'] },
        { id: 2, name: '情节类', tags: ['动作', '场景', '事件'] }
    ],
    classifications: ['叙事类', '描写类', '对话类'],
    selectedText: '',
    selectedRange: null,
    selectedTags: [],
    popupPosition: { left: 200, top: 200 }
};

let currentCategoryId = null;
let closePopupTimer = null;

function init() {
    renderBookLists();
    renderTagCategories();
    renderClassifications();
    initTextSelection();
    updateProgress();
    loadCurrentBook();
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.annotation-popup') && !e.target.closest('.text-content')) {
            scheduleClosePopup();
        }
    });
    document.addEventListener('selectionchange', function() {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length === 0) {
            scheduleClosePopup();
        }
    });
}

function scheduleClosePopup() {
    if (closePopupTimer) {
        clearTimeout(closePopupTimer);
    }
    closePopupTimer = setTimeout(function() {
        closeAnnotationPopup();
    }, 200);
}

function renderBookLists() {
    const pendingList = document.getElementById('bookList');
    const completedList = document.getElementById('completedBookList');

    pendingList.innerHTML = appData.pendingBooks.map(function(book, index) {
        const isActive = appData.currentBookType === 'pending' && index === appData.currentIndex;
        return '<div class="book-item ' + (isActive ? 'active' : '') + '" onclick="selectPendingBook(' + index + ')">' + book.title + '</div>';
    }).join('');

    completedList.innerHTML = appData.completedBooks.map(function(book, index) {
        const isActive = appData.currentBookType === 'completed' && index === appData.currentIndex;
        return '<div class="book-item completed-book ' + (isActive ? 'active' : '') + '" onclick="selectCompletedBook(' + index + ')">' + book.title + '</div>';
    }).join('');
}

function selectPendingBook(index) {
    appData.currentIndex = index;
    appData.currentBookType = 'pending';
    renderBookLists();
    loadCurrentBook();
    enableTools();
}

function selectCompletedBook(index) {
    appData.currentIndex = index;
    appData.currentBookType = 'completed';
    renderBookLists();
    loadCurrentBook();
    disableTools();
}

function loadCurrentBook() {
    const books = appData.currentBookType === 'pending' ? appData.pendingBooks : appData.completedBooks;
    const book = books[appData.currentIndex];
    if (!book) return;

    document.getElementById('currentTitle').textContent = book.title.replace('第3章', '第三回').replace('第5章', '第五回').replace('第10章', '第十回').replace('第2章', '第二回');
    renderTextContent(book);
}

function renderTextContent(book) {
    const textContent = document.getElementById('textContent');
    let content = book.content;
    book.annotations.forEach(function(ann) {
        const escapedText = ann.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedText, 'g');
        content = content.replace(regex, '<mark class="annotation-mark" data-tag="' + ann.tags.join(', ') + '">' + ann.text + '</mark>');
    });
    textContent.innerHTML = content.split('\n\n').map(function(p) { return '<p>' + p + '</p>'; }).join('');
}

function enableTools() {
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
    submitBtn.style.cursor = 'pointer';
}

function disableTools() {
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.5';
    submitBtn.style.cursor = 'not-allowed';
}

function renderTagCategories() {
    const tagCategories = document.getElementById('tagCategories');
    const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#00ced1'];
    tagCategories.innerHTML = appData.tagCategories.map(function(category, catIndex) {
        const color = colors[catIndex % colors.length];
        return '<div class="tag-category" style="border-color: ' + color + '">' +
            '<div class="tag-category-header">' +
                '<span class="tag-category-title" style="color: ' + color + '">' + category.name + '</span>' +
                '<div class="tag-category-actions">' +
                    '<button class="tag-category-add" onclick="showAddTagModal(' + category.id + ')">+ 添加标签</button>' +
                    '<button class="tag-category-remove" onclick="removeTagCategory(' + category.id + ')">&times;</button>' +
                '</div>' +
            '</div>' +
            '<div class="tag-list">' +
                category.tags.map(function(tag) {
                    return '<span class="tag-item" onclick="applyTagFromPanel(\'' + tag + '\')">' + tag + '<span class="remove-tag" onclick="event.stopPropagation(); removeTag(' + category.id + ', \'' + tag + '\')">&times;</span></span>';
                }).join('') +
            '</div>' +
        '</div>';
    }).join('');
}

function renderClassifications() {
    const classificationGroup = document.getElementById('classificationGroup');
    classificationGroup.innerHTML = appData.classifications.map(function(cls, index) {
        return '<label class="radio-item"><input type="radio" name="classification" value="' + cls + '" ' + (index === 0 ? 'checked' : '') + '><span>' + cls + '</span></label>';
    }).join('');
}

function initTextSelection() {
    const textContent = document.getElementById('textContent');
    if (!textContent) {
        console.error('textContent元素不存在');
        return;
    }

    textContent.addEventListener('mouseup', function(e) {
        if (appData.currentBookType === 'completed') return;
        
        e.stopPropagation();

        const selection = window.getSelection();
        if (!selection) {
            closeAnnotationPopup();
            return;
        }

        if (selection.rangeCount === 0) {
            closeAnnotationPopup();
            return;
        }

        const selectedText = selection.toString().trim();

        if (selectedText.length > 0 && selectedText.length < 500) {
            appData.selectedText = selectedText;
            appData.selectedRange = selection.getRangeAt(0).cloneRange();
            appData.selectedTags = [];
            showAnnotationPopup(e);
        } else {
            closeAnnotationPopup();
        }
    });

    textContent.addEventListener('touchend', function(e) {
        if (appData.currentBookType === 'completed') return;
        
        e.stopPropagation();

        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
            closeAnnotationPopup();
            return;
        }

        const selectedText = selection.toString().trim();
        if (selectedText.length > 0 && selectedText.length < 500) {
            appData.selectedText = selectedText;
            appData.selectedRange = selection.getRangeAt(0).cloneRange();
            appData.selectedTags = [];
            showAnnotationPopup(e);
        }
    });
}

function showAnnotationPopup(e) {
    if (closePopupTimer) {
        clearTimeout(closePopupTimer);
        closePopupTimer = null;
    }

    const popup = document.getElementById('annotationPopup');
    const popupContent = document.getElementById('popupContent');

    if (!popup || !popupContent) {
        return;
    }

    let popupHtml = '';
    if (appData.tagCategories.length === 0) {
        popupHtml = '<div class="popup-empty">暂无标签，请先在右侧添加标签分类</div>';
    } else {
        appData.tagCategories.forEach(function(category) {
            popupHtml += '<div class="popup-category">' +
                '<div class="popup-category-title">' + category.name + '</div>' +
                '<div class="popup-tags">';
            if (category.tags.length === 0) {
                popupHtml += '<span class="popup-empty">- 暂无标签 -</span>';
            } else {
                category.tags.forEach(function(tag) {
                    const isSelected = appData.selectedTags.includes(tag);
                    popupHtml += '<span class="popup-tag' + (isSelected ? ' popup-tag-selected' : '') + '" onclick="toggleTagSelection(event, \'' + tag + '\')">' + tag + '</span>';
                });
            }
            popupHtml += '</div></div>';
        });
    }

    popupContent.innerHTML = popupHtml;

    if (e) {
        try {
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                const rect = range.getBoundingClientRect();

                let left = rect.left + (rect.width / 2) - 140;
                let top = rect.bottom + 8;

                if (left < 20) left = 20;
                if (left > window.innerWidth - 340) left = window.innerWidth - 340;
                if (top > window.innerHeight - 300) top = rect.top - 260;
                if (top < 50) top = 50;

                appData.popupPosition = { left, top };
                popup.style.left = left + 'px';
                popup.style.top = top + 'px';
            }
        } catch (err) {
            console.error('计算弹窗位置失败:', err);
        }
    }

    popup.classList.add('show');
}

function closeAnnotationPopup() {
    const popup = document.getElementById('annotationPopup');
    popup.classList.remove('show');
    appData.selectedText = '';
    appData.selectedRange = null;
    appData.selectedTags = [];
}

function toggleTagSelection(e, tag) {
    if (e) {
        e.stopPropagation();
    }

    const index = appData.selectedTags.indexOf(tag);
    if (index > -1) {
        appData.selectedTags.splice(index, 1);
    } else {
        appData.selectedTags.push(tag);
    }
    showAnnotationPopup();
}

function applySelectedTags() {
    if (appData.currentBookType === 'completed') return;

    if (appData.selectedTags.length === 0) {
        alert('请至少选择一个标签！');
        return;
    }

    if (!appData.selectedText || !appData.selectedRange) {
        alert('请先选中文本！');
        return;
    }

    const textContent = document.getElementById('textContent');

    try {
        const selection = window.getSelection();
        selection.removeAllRanges();

        const range = appData.selectedRange.cloneRange();
        const mark = document.createElement('mark');
        const tags = appData.selectedTags.join(', ');
        mark.setAttribute('data-tag', tags);
        mark.className = 'annotation-mark';

        range.surroundContents(mark);

        selection.removeAllRanges();

        const books = appData.pendingBooks;
        const book = books[appData.currentIndex];
        book.annotations.push({
            text: appData.selectedText,
            tags: [...appData.selectedTags],
            timestamp: Date.now()
        });

        closeAnnotationPopup();
    } catch (err) {
        console.error('标注失败:', err);
        alert('标注失败，请尝试重新选择文本');
    }
}

function applyTagFromPanel(tag) {
    if (appData.currentBookType === 'completed') return;

    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    if (selectedText.length > 0) {
        appData.selectedText = selectedText;
        if (selection.rangeCount > 0) {
            appData.selectedRange = selection.getRangeAt(0).cloneRange();
        }
        appData.selectedTags = [tag];
        applySelectedTags();
    }
}

function addTagCategory() {
    const input = document.getElementById('newTagInput');
    const name = input.value.trim();
    if (!name) {
        alert('请输入分类名称！');
        return;
    }
    appData.tagCategories.push({ id: Date.now(), name: name, tags: [] });
    input.value = '';
    renderTagCategories();
}

function removeTagCategory(id) {
    appData.tagCategories = appData.tagCategories.filter(function(cat) { return cat.id !== id; });
    renderTagCategories();
}

function showAddTagModal(categoryId) {
    currentCategoryId = categoryId;
    document.getElementById('addTagModal').classList.add('show');
    document.getElementById('tagNameInput').value = '';
    document.getElementById('tagNameInput').focus();
}

function closeAddTagModal() {
    document.getElementById('addTagModal').classList.remove('show');
    currentCategoryId = null;
}

function confirmAddTag() {
    const tagName = document.getElementById('tagNameInput').value.trim();
    if (!tagName) {
        alert('请输入标签名称！');
        return;
    }
    if (currentCategoryId) {
        const category = appData.tagCategories.find(function(cat) { return cat.id === currentCategoryId; });
        if (category) {
            category.tags.push(tagName);
            renderTagCategories();
        }
    }
    closeAddTagModal();
}

function removeTag(categoryId, tagName) {
    const category = appData.tagCategories.find(function(cat) { return cat.id === categoryId; });
    if (category) {
        category.tags = category.tags.filter(function(tag) { return tag !== tagName; });
        renderTagCategories();
    }
}

function prevItem() {
    const books = appData.currentBookType === 'pending' ? appData.pendingBooks : appData.completedBooks;
    if (appData.currentIndex > 0) {
        if (appData.currentBookType === 'pending') {
            selectPendingBook(appData.currentIndex - 1);
        } else {
            selectCompletedBook(appData.currentIndex - 1);
        }
    }
}

function nextItem() {
    const books = appData.currentBookType === 'pending' ? appData.pendingBooks : appData.completedBooks;
    if (appData.currentIndex < books.length - 1) {
        if (appData.currentBookType === 'pending') {
            selectPendingBook(appData.currentIndex + 1);
        } else {
            selectCompletedBook(appData.currentIndex + 1);
        }
    }
}

function skipItem() {
    if (appData.currentBookType === 'completed') return;

    if (confirm('确定要跳过这个任务吗？')) {
        if (appData.currentIndex < appData.pendingBooks.length - 1) {
            selectPendingBook(appData.currentIndex + 1);
        }
    }
}

function saveDraft() {
    alert('草稿已保存！');
}

function submitAnnotation() {
    if (appData.currentBookType === 'completed') return;

    const book = appData.pendingBooks[appData.currentIndex];
    appData.completedBooks.unshift(book);
    appData.pendingBooks.splice(appData.currentIndex, 1);

    if (appData.pendingBooks.length > 0) {
        appData.currentIndex = Math.min(appData.currentIndex, appData.pendingBooks.length - 1);
        selectPendingBook(appData.currentIndex);
    } else if (appData.completedBooks.length > 0) {
        selectCompletedBook(0);
    }

    updateProgress();
    alert('标注已提交！');
}

function updateProgress() {
    const total = appData.pendingBooks.length + appData.completedBooks.length;
    const completed = appData.completedBooks.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('totalTasks').textContent = total + '条';
    document.getElementById('completedTasks').textContent = completed + '条';
    document.getElementById('completionRate').textContent = rate + '%';
    document.getElementById('progressFill').style.width = rate + '%';
}

function showImportModal() {
    document.getElementById('importModal').classList.add('show');
}

function closeImportModal() {
    document.getElementById('importModal').classList.remove('show');
    document.getElementById('fileInput').value = '';
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const fileName = file.name;
    const fileExtension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();

    if (fileExtension === '.docx') {
        const reader = new FileReader();
        reader.onload = function(e) {
            const arrayBuffer = e.target.result;
            mammoth.extractRawText({ arrayBuffer: arrayBuffer })
                .then(function(result) {
                    const content = result.value;
                    const newBook = {
                        id: Date.now(),
                        title: fileName.replace(/\.[^/.]+$/, ''),
                        content: content,
                        annotations: []
                    };
                    appData.pendingBooks.push(newBook);
                    renderBookLists();
                    updateProgress();
                    closeImportModal();
                    alert('Word文档导入成功！');
                })
                .catch(function(err) {
                    alert('Word文档解析失败：' + err.message);
                });
        };
        reader.readAsArrayBuffer(file);
    } else {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            const newBook = {
                id: Date.now(),
                title: fileName.replace(/\.[^/.]+$/, ''),
                content: content,
                annotations: []
            };
            appData.pendingBooks.push(newBook);
            renderBookLists();
            updateProgress();
            closeImportModal();
            alert('文档导入成功！');
        };
        reader.readAsText(file);
    }
}

document.getElementById('importModal').addEventListener('click', function(e) {
    if (e.target === document.getElementById('importModal')) {
        closeImportModal();
    }
});

document.getElementById('addTagModal').addEventListener('click', function(e) {
    if (e.target === document.getElementById('addTagModal')) {
        closeAddTagModal();
    }
});

document.getElementById('tagNameInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        confirmAddTag();
    }
});

document.addEventListener('DOMContentLoaded', init);