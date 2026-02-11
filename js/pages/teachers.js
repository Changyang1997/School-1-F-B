// Teachers Page
// NamTheun2 School Management System

const TeachersPage = {
    searchTerm: '',

    render(container) {
        const teachers = AppState.get('teachers') || [];
        const isAdmin = AppState.get('isAdmin');
        const filteredTeachers = searchFilter(teachers, this.searchTerm, 'firstName', 'lastName', 'subjectSpecialty');

        container.innerHTML = `
            <div class="space-y-8 pb-10">
                <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 class="text-3xl font-bold text-slate-800 dark:text-white">${t('teachers_title')}</h2>
                        <p class="text-slate-500 mt-1">${isAdmin ? t('teachers_desc_admin') : t('teachers_desc_view')}</p>
                    </div>
                    <div class="flex flex-wrap gap-3 items-center">
                        <div id="export-container">${ExportActions.render()}</div>
                        <div class="hidden md:flex items-center px-4 py-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 h-10">
                            <i data-lucide="users" class="w-4 h-4 text-blue-500 mr-2"></i>
                            <span class="font-semibold">${teachers.length}</span>
                            <span class="ml-1 text-slate-400 text-sm">${t('person')}</span>
                        </div>
                        ${isAdmin ? `<button id="add-teacher-btn" class="flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg"><i data-lucide="plus" class="w-5 h-5 mr-2"></i>${t('add_teacher')}</button>` : ''}
                    </div>
                </div>
                <div class="relative max-w-2xl">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><i data-lucide="search" class="w-5 h-5"></i></div>
                    <input type="text" id="search-input" placeholder="${t('search_teacher')}" class="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none" value="${this.searchTerm}">
                </div>
                ${filteredTeachers.length > 0 ? `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">${filteredTeachers.map(t => this.renderCard(t, isAdmin)).join('')}</div>` : `<div class="text-center py-20 text-slate-400">${t('no_teachers')}</div>`}
            </div>
        `;
        refreshIcons();
        this.bindEvents(filteredTeachers);
    },

    renderCard(teacher, isAdmin) {
        return `<div class="group relative bg-white dark:bg-dark-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:shadow-xl transition-all">
            ${isAdmin ? `<div class="absolute top-4 right-4 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity"><button class="edit-btn p-2 text-slate-400 hover:text-blue-600 rounded-lg" data-id="${teacher.id}"><i data-lucide="edit-2" class="w-4 h-4"></i></button><button class="delete-btn p-2 text-slate-400 hover:text-rose-600 rounded-lg" data-id="${teacher.id}"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div>` : ''}
            <div class="flex items-start space-x-4 mb-6">
                <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white shadow-lg ${getAvatarColor(teacher.firstName)}">${teacher.firstName[0]}</div>
                <div><h3 class="text-lg font-bold text-slate-800 dark:text-white">${escapeHtml(teacher.firstName)} ${escapeHtml(teacher.lastName)}</h3><div class="text-slate-500 text-sm mt-1">${escapeHtml(teacher.position)}</div></div>
            </div>
            <div class="space-y-3">
                <div class="flex items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><i data-lucide="book-open" class="w-4 h-4 mr-3 text-blue-500"></i><span class="text-sm">${t('subject')}: ${escapeHtml(teacher.subjectSpecialty)}</span></div>
                <div class="flex items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><i data-lucide="phone" class="w-4 h-4 mr-3 text-emerald-500"></i><span class="text-sm font-mono">${t('phone')}: ${escapeHtml(teacher.phone)}</span></div>
            </div>
        </div>`;
    },

    bindEvents(filteredTeachers) {
        document.getElementById('search-input')?.addEventListener('input', debounce((e) => { this.searchTerm = e.target.value; Router.render(); }, 300));
        document.getElementById('add-teacher-btn')?.addEventListener('click', () => this.showModal());
        const exportContainer = document.getElementById('export-container');
        if (exportContainer) ExportActions.bind(exportContainer, () => this.exportCSV(filteredTeachers), () => this.exportPDF(filteredTeachers));
        document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', () => { const t = (AppState.get('teachers') || []).find(x => x.id === btn.dataset.id); if (t) this.showModal(t); }));
        document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', () => { if (confirm(t('confirm_delete'))) { AppState.setTeachers((AppState.get('teachers') || []).filter(x => x.id !== btn.dataset.id)); Router.render(); } }));
    },

    showModal(editData = null) {
        const isEdit = !!editData;
        const content = `<div class="px-6 py-4 border-b flex justify-between items-center"><h3 class="text-lg font-bold">${isEdit ? t('edit') : t('add_teacher')}</h3><button id="close-modal-btn" class="text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-5 h-5"></i></button></div>
            <form id="teacher-form" class="p-6 space-y-4">
                <div class="grid grid-cols-2 gap-4"><div><label class="block text-sm font-medium mb-1">ຊື່ແທ້</label><input required id="firstName" class="w-full p-2 rounded-lg border dark:bg-slate-800" value="${isEdit ? escapeHtml(editData.firstName) : ''}"></div><div><label class="block text-sm font-medium mb-1">ນາມສະກຸນ</label><input required id="lastName" class="w-full p-2 rounded-lg border dark:bg-slate-800" value="${isEdit ? escapeHtml(editData.lastName) : ''}"></div></div>
                <div><label class="block text-sm font-medium mb-1">ຕຳແໜ່ງ</label><input required id="position" class="w-full p-2 rounded-lg border dark:bg-slate-800" value="${isEdit ? escapeHtml(editData.position) : ''}"></div>
                <div><label class="block text-sm font-medium mb-1">ວິຊາທີ່ສອນ</label><input list="subjects-list" id="subjectSpecialty" class="w-full p-2 rounded-lg border dark:bg-slate-800" value="${isEdit ? escapeHtml(editData.subjectSpecialty) : SUBJECTS[0]}"><datalist id="subjects-list">${SUBJECTS.map(s => `<option value="${s}">`).join('')}</datalist></div>
                <div><label class="block text-sm font-medium mb-1">ເບີໂທ</label><input required id="phone" class="w-full p-2 rounded-lg border dark:bg-slate-800" value="${isEdit ? escapeHtml(editData.phone) : ''}"></div>
                <div class="flex justify-end space-x-3 pt-4"><button type="button" id="cancel-btn" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">${t('cancel')}</button><button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">${t('save')}</button></div>
            </form>`;
        Modal.show(content);
        refreshIcons();
        document.getElementById('close-modal-btn')?.addEventListener('click', () => Modal.close());
        document.getElementById('cancel-btn')?.addEventListener('click', () => Modal.close());
        document.getElementById('teacher-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = { firstName: document.getElementById('firstName').value, lastName: document.getElementById('lastName').value, position: document.getElementById('position').value, subjectSpecialty: document.getElementById('subjectSpecialty').value || SUBJECTS[0], phone: document.getElementById('phone').value, profilePicture: '' };
            const teachers = AppState.get('teachers') || [];
            if (isEdit) { AppState.setTeachers(teachers.map(t => t.id === editData.id ? { ...formData, id: editData.id } : t)); }
            else { AppState.setTeachers([...teachers, { ...formData, id: generateId() }]); }
            Modal.close(); Router.render();
        });
    },

    exportCSV(teachers) { ExportService.exportToCSV('Teachers_List', ['ID', 'First Name', 'Last Name', 'Position', 'Phone', 'Subject'], teachers.map(t => [t.id, t.firstName, t.lastName, t.position, t.phone, t.subjectSpecialty])); },
    exportPDF(teachers) { ExportService.exportToPDF('Teachers_List', 'Teachers Directory', ['First Name', 'Last Name', 'Position', 'Phone', 'Subject'], teachers.map(t => [t.firstName, t.lastName, t.position, t.phone, t.subjectSpecialty])); }
};
Router.register('teachers', (container) => TeachersPage.render(container));
