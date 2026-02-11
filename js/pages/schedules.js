// Schedules Page
const SchedulesPage = {
    viewMode: 'CLASS', selectedDay: DAYS[0],
    render(container) {
        const schedule = AppState.get('schedule') || []; const teachers = AppState.get('teachers') || []; const students = AppState.get('students') || []; const grades = AppState.get('grades') || []; const periodConfig = AppState.get('periodConfig') || DEFAULT_PERIOD_CONFIG; const isAdmin = AppState.get('isAdmin');
        const allClassKeys = [...new Set([...students.map(s => `${s.grade}|${s.classRoom}`), ...schedule.map(s => `${s.grade}|${s.classRoom}`)])].sort((a, b) => { const [gA, cA] = a.split('|'); const [gB, cB] = b.split('|'); const gIdxA = grades.indexOf(gA); const gIdxB = grades.indexOf(gB); if (gIdxA !== gIdxB) return gIdxA - gIdxB; return cA.localeCompare(cB); });
        const sortedPeriods = [...periodConfig].sort((a, b) => a.id - b.id);
        const getCellContent = (periodId, rowKey) => schedule.find(s => { if (s.day !== this.selectedDay || s.period !== periodId) return false; if (this.viewMode === 'CLASS') { const [g, c] = rowKey.split('|'); return s.grade === g && s.classRoom === c; } return s.teacherId === rowKey; });
        const rowKeys = this.viewMode === 'CLASS' ? allClassKeys : teachers.map(t => t.id);
        container.innerHTML = `<div class="space-y-6 h-full flex flex-col"><div class="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white dark:bg-dark-surface p-4 rounded-2xl shadow-sm border">
            <div><h2 class="text-2xl font-bold flex items-center"><i data-lucide="calendar" class="w-6 h-6 mr-2 text-blue-600"></i>${t('schedules_title')}</h2><p class="text-sm text-slate-500 mt-1">${t('schedules_desc')}</p></div>
            <div class="flex flex-wrap gap-3 items-center w-full xl:w-auto"><div id="export-container">${ExportActions.render()}</div>
                ${isAdmin ? `<button id="settings-btn" class="flex items-center px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-bold border"><i data-lucide="settings" class="w-4 h-4 mr-2"></i>${t('period_settings')}</button>` : ''}
                <div class="w-px h-8 bg-slate-200 hidden sm:block"></div>
                <div class="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl"><button class="view-mode-btn flex items-center px-4 py-2 rounded-lg text-sm font-medium ${this.viewMode === 'CLASS' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}" data-mode="CLASS"><i data-lucide="users" class="w-4 h-4 mr-2"></i>${t('view_by_class')}</button><button class="view-mode-btn flex items-center px-4 py-2 rounded-lg text-sm font-medium ${this.viewMode === 'TEACHER' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}" data-mode="TEACHER"><i data-lucide="user" class="w-4 h-4 mr-2"></i>${t('view_by_teacher')}</button></div>
                <div class="flex overflow-x-auto space-x-1 w-full sm:w-auto">${DAYS.map(d => `<button class="day-btn px-4 py-2 rounded-xl text-sm font-medium border ${this.selectedDay === d ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white dark:bg-slate-800 text-slate-600'}" data-day="${d}">${d}</button>`).join('')}</div></div></div>
            <div class="flex-1 overflow-hidden bg-surface dark:bg-dark-surface rounded-2xl shadow-sm border flex flex-col"><div class="overflow-auto flex-1"><table class="w-full border-collapse"><thead class="bg-slate-50 dark:bg-slate-800 sticky top-0 z-20"><tr><th class="p-4 text-left min-w-[200px] border-b border-r text-slate-500 text-xs uppercase font-bold">${this.viewMode === 'CLASS' ? `${t('grade_level')} / ${t('classroom')}` : t('teachers')}</th>${sortedPeriods.map(p => `<th class="p-3 text-center min-w-[180px] border-b border-r"><div class="flex flex-col items-center"><span class="font-bold text-slate-700 dark:text-slate-200">${p.name}</span><span class="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full mt-1">${p.startTime} - ${p.endTime}</span></div></th>`).join('')}</tr></thead>
                <tbody class="divide-y">${rowKeys.map(rowKey => {
            let labelNode = ''; if (this.viewMode === 'CLASS') { const [g, c] = rowKey.split('|'); labelNode = `<div class="flex items-center"><div class="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm mr-3">${c}</div><div><div class="font-bold">${g}</div><div class="text-xs text-slate-500">${t('classroom')} ${c}</div></div></div>`; } else { const tr = teachers.find(x => x.id === rowKey); if (!tr) return ''; labelNode = `<div class="flex items-center"><div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm mr-3">${tr.firstName[0]}</div><div><div class="font-bold">${tr.firstName} ${tr.lastName}</div><div class="text-xs text-slate-500">${tr.subjectSpecialty}</div></div></div>`; }
            return `<tr class="group hover:bg-slate-50 dark:hover:bg-slate-800/30"><td class="p-4 border-r">${labelNode}</td>${sortedPeriods.map(period => { const item = getCellContent(period.id, rowKey); return `<td class="p-2 border-r h-[100px] align-top relative">${item ? `<div class="h-full w-full bg-blue-50 dark:bg-blue-900/20 border border-blue-100 rounded-xl p-3 flex flex-col justify-center ${isAdmin ? 'cursor-pointer hover:bg-blue-100' : ''}" ${isAdmin ? `onclick="SchedulesPage.editItem('${item.id}')"` : ''}><div class="font-bold text-blue-700 text-sm text-center mb-1">${escapeHtml(item.subjectId)}</div><div class="text-xs text-slate-500 text-center">${this.viewMode === 'CLASS' ? (teachers.find(t => t.id === item.teacherId)?.firstName || 'Unknown') : `${item.grade}/${item.classRoom}`}</div></div>` : (isAdmin ? `<div class="h-full w-full rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-slate-300 opacity-0 group-hover:opacity-100 cursor-pointer hover:text-blue-500 hover:border-blue-300" onclick="SchedulesPage.addItem(${period.id},'${rowKey}')"><i data-lucide="plus" class="w-5 h-5"></i></div>` : '')}</td>`; }).join('')}</tr>`;
        }).join('')}${rowKeys.length === 0 ? `<tr><td colspan="${sortedPeriods.length + 1}" class="p-8 text-center text-slate-400">ບໍ່ມີຂໍ້ມູນ</td></tr>` : ''}</tbody></table></div></div></div>`;
        refreshIcons(); this.bindEvents();
    },
    bindEvents() {
        document.querySelectorAll('.view-mode-btn').forEach(b => b.addEventListener('click', () => { this.viewMode = b.dataset.mode; Router.render(); }));
        document.querySelectorAll('.day-btn').forEach(b => b.addEventListener('click', () => { this.selectedDay = b.dataset.day; Router.render(); }));
        document.getElementById('settings-btn')?.addEventListener('click', () => this.showPeriodSettingsModal());
        const exp = document.getElementById('export-container'); if (exp) ExportActions.bind(exp, () => this.exportCSV(), () => this.exportPDF());
    },

    // Period Settings Modal
    showPeriodSettingsModal() {
        const periodConfig = AppState.get('periodConfig') || DEFAULT_PERIOD_CONFIG;
        const sortedPeriods = [...periodConfig].sort((a, b) => a.id - b.id);

        const content = `
            <div class="px-6 py-4 border-b flex justify-between items-center">
                <h3 class="text-lg font-bold">${t('period_settings')}</h3>
                <button id="close-period-settings" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div class="p-6">
                <form id="add-period-form" class="grid grid-cols-4 gap-2 mb-4">
                    <input type="text" id="new-period-name" placeholder="ຊື່ຊົ່ວໂມງ" class="col-span-2 p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                    <input type="time" id="new-period-start" class="p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                    <input type="time" id="new-period-end" class="p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                    <button type="submit" class="col-span-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex items-center justify-center">
                        <i data-lucide="plus" class="w-4 h-4 mr-2"></i>ເພີ່ມຊົ່ວໂມງໃໝ່
                    </button>
                </form>
                
                <div class="space-y-2 max-h-[350px] overflow-y-auto">
                    <div class="text-xs text-slate-500 font-bold mb-2">ລາຍການຊົ່ວໂມງເຮຽນ (${sortedPeriods.length})</div>
                    ${sortedPeriods.map((p, i) => `
                        <div class="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl group hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                            <div class="flex-1">
                                <div class="font-bold text-slate-700 dark:text-slate-300">${escapeHtml(p.name)}</div>
                                <div class="text-xs text-slate-500 font-mono">${p.startTime} - ${p.endTime}</div>
                            </div>
                            <div class="flex gap-1">
                                <button data-action="edit-period" data-id="${p.id}" class="p-1.5 text-slate-400 hover:text-blue-500 rounded" title="ແກ້ໄຂ">
                                    <i data-lucide="pencil" class="w-4 h-4"></i>
                                </button>
                                <button data-action="delete-period" data-id="${p.id}" class="p-1.5 text-slate-400 hover:text-rose-500 rounded" title="ລຶບ">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                    ${sortedPeriods.length === 0 ? '<p class="text-center text-slate-400 text-sm py-4">ບໍ່ມີຊົ່ວໂມງເຮຽນ</p>' : ''}
                </div>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-md' });
        refreshIcons();

        // Close button
        document.getElementById('close-period-settings')?.addEventListener('click', () => Modal.close());

        // Add period form
        document.getElementById('add-period-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('new-period-name').value.trim();
            const startTime = document.getElementById('new-period-start').value;
            const endTime = document.getElementById('new-period-end').value;

            if (!name || !startTime || !endTime) {
                alert('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ');
                return;
            }

            const maxId = periodConfig.reduce((max, p) => Math.max(max, p.id), 0);
            const newPeriod = { id: maxId + 1, name, startTime, endTime };
            const updatedPeriods = [...periodConfig, newPeriod];

            AppState.setPeriodConfig(updatedPeriods);
            Modal.close();
            this.showPeriodSettingsModal();
            Router.render();
        });

        // Edit period buttons
        document.querySelectorAll('[data-action="edit-period"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const periodId = parseInt(btn.dataset.id);
                const period = periodConfig.find(p => p.id === periodId);
                if (period) {
                    this.showEditPeriodModal(period, periodConfig);
                }
            });
        });

        // Delete period buttons
        document.querySelectorAll('[data-action="delete-period"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const periodId = parseInt(btn.dataset.id);
                const period = periodConfig.find(p => p.id === periodId);

                if (confirm(`ຕ້ອງການລຶບ "${period.name}"?\n\nໝາຍເຫດ: ຕາຕະລາງເຮຽນທີ່ໃຊ້ຊົ່ວໂມງນີ້ຈະຖືກລຶບໄປນຳ`)) {
                    // Remove period from config
                    const updatedPeriods = periodConfig.filter(p => p.id !== periodId);
                    AppState.setPeriodConfig(updatedPeriods);

                    // Remove schedules that use this period
                    const schedule = AppState.get('schedule') || [];
                    const updatedSchedule = schedule.filter(s => s.period !== periodId);
                    AppState.setSchedule(updatedSchedule);

                    Modal.close();
                    this.showPeriodSettingsModal();
                    Router.render();
                }
            });
        });
    },

    // Edit Period Modal
    showEditPeriodModal(period, periodConfig) {
        const content = `
            <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <h3 class="text-lg font-bold">ແກ້ໄຂຊົ່ວໂມງເຮຽນ</h3>
                <button id="close-edit-period" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            
            <div class="p-6">
                <form id="edit-period-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຊື່ຊົ່ວໂມງ</label>
                        <input 
                            type="text" 
                            id="edit-period-name"
                            value="${escapeHtml(period.name)}"
                            class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ເວລາເລີ່ມ</label>
                            <input 
                                type="time" 
                                id="edit-period-start"
                                value="${period.startTime}"
                                class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ເວລາສິ້ນສຸດ</label>
                            <input 
                                type="time" 
                                id="edit-period-end"
                                value="${period.endTime}"
                                class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                        </div>
                    </div>
                    <div class="flex gap-2 pt-2">
                        <button type="button" id="cancel-edit-period" class="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 font-medium">
                            ຍົກເລີກ
                        </button>
                        <button type="submit" class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            ບັນທຶກການແກ້ໄຂ
                        </button>
                    </div>
                </form>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-sm' });
        refreshIcons();

        // Focus on name input
        setTimeout(() => {
            document.getElementById('edit-period-name')?.focus();
        }, 100);

        // Close button
        document.getElementById('close-edit-period')?.addEventListener('click', () => {
            Modal.close();
            this.showPeriodSettingsModal();
        });

        // Cancel button
        document.getElementById('cancel-edit-period')?.addEventListener('click', () => {
            Modal.close();
            this.showPeriodSettingsModal();
        });

        // Edit form submit
        document.getElementById('edit-period-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('edit-period-name').value.trim();
            const startTime = document.getElementById('edit-period-start').value;
            const endTime = document.getElementById('edit-period-end').value;

            if (!name || !startTime || !endTime) {
                alert('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ');
                return;
            }

            // Update period in config
            const updatedPeriods = periodConfig.map(p => {
                if (p.id === period.id) {
                    return { ...p, name, startTime, endTime };
                }
                return p;
            });

            AppState.setPeriodConfig(updatedPeriods);

            // Update schedule items that use this period with new times
            const schedule = AppState.get('schedule') || [];
            const updatedSchedule = schedule.map(s => {
                if (s.period === period.id) {
                    return { ...s, startTime, endTime };
                }
                return s;
            });
            AppState.setSchedule(updatedSchedule);

            Modal.close();
            this.showPeriodSettingsModal();
            Router.render();
        });
    },

    // Add Schedule Item
    addItem(periodId, rowKey) {
        const teachers = AppState.get('teachers') || [];
        const students = AppState.get('students') || [];
        const grades = AppState.get('grades') || [];
        const periodConfig = AppState.get('periodConfig') || DEFAULT_PERIOD_CONFIG;
        const gradeSubjects = AppState.get('gradeSubjects') || {};

        const period = periodConfig.find(p => p.id === periodId);
        if (!period) return;

        // Get all unique class combinations
        const allClassKeys = [...new Set(students.map(s => `${s.grade}|${s.classRoom}`))].sort();

        // Determine initial values based on view mode
        let initialTeacherId = '';
        let initialGrade = '';
        let initialClassRoom = '';

        if (this.viewMode === 'TEACHER') {
            initialTeacherId = rowKey;
        } else {
            const [g, c] = rowKey.split('|');
            initialGrade = g;
            initialClassRoom = c;
        }

        // Get subjects for the selected grade
        const getSubjectsForGrade = (grade) => gradeSubjects[grade] || INITIAL_SUBJECTS;

        const content = `
            <div class="px-6 py-4 border-b flex justify-between items-center">
                <h3 class="text-lg font-bold">ເພີ່ມວິຊາເຮຽນ</h3>
                <button id="close-add-schedule" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div class="p-6">
                <form id="add-schedule-form" class="space-y-4">
                    <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
                        <div class="flex items-center text-blue-700 dark:text-blue-400">
                            <i data-lucide="clock" class="w-4 h-4 mr-2"></i>
                            <span class="font-bold">${escapeHtml(period.name)}</span>
                            <span class="ml-2 text-blue-500">(${period.startTime} - ${period.endTime})</span>
                        </div>
                        <div class="mt-1 text-blue-600 dark:text-blue-300">ວັນ: ${this.selectedDay}</div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຄູສອນ</label>
                        <select id="schedule-teacher" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" ${this.viewMode === 'TEACHER' ? 'disabled' : ''}>
                            <option value="">-- ເລືອກຄູສອນ --</option>
                            ${teachers.map(t => `<option value="${t.id}" ${t.id === initialTeacherId ? 'selected' : ''}>${t.firstName} ${t.lastName} (${t.subjectSpecialty})</option>`).join('')}
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຊັ້ນຮຽນ</label>
                            <select id="schedule-grade" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" ${this.viewMode === 'CLASS' ? 'disabled' : ''}>
                                <option value="">-- ເລືອກຊັ້ນ --</option>
                                ${grades.map(g => `<option value="${g}" ${g === initialGrade ? 'selected' : ''}>${g}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຫ້ອງຮຽນ</label>
                            <select id="schedule-classroom" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500" ${this.viewMode === 'CLASS' ? 'disabled' : ''}>
                                <option value="">-- ເລືອກຫ້ອງ --</option>
                                ${this.viewMode === 'CLASS' ? `<option value="${initialClassRoom}" selected>${initialClassRoom}</option>` : ''}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ວິຊາ</label>
                        <select id="schedule-subject" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">-- ເລືອກວິຊາ --</option>
                            ${getSubjectsForGrade(initialGrade).map(s => `<option value="${s}">${s}</option>`).join('')}
                        </select>
                    </div>

                    <div class="flex gap-2 pt-2">
                        <button type="button" id="cancel-add-schedule" class="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 font-medium">
                            ຍົກເລີກ
                        </button>
                        <button type="submit" class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            ບັນທຶກ
                        </button>
                    </div>
                </form>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-md' });
        refreshIcons();

        // Close buttons
        document.getElementById('close-add-schedule')?.addEventListener('click', () => Modal.close());
        document.getElementById('cancel-add-schedule')?.addEventListener('click', () => Modal.close());

        // Grade change - update classroom options
        const gradeSelect = document.getElementById('schedule-grade');
        const classroomSelect = document.getElementById('schedule-classroom');
        const subjectSelect = document.getElementById('schedule-subject');

        gradeSelect?.addEventListener('change', () => {
            const selectedGrade = gradeSelect.value;

            // Update classrooms based on selected grade
            const classRooms = [...new Set(students.filter(s => s.grade === selectedGrade).map(s => s.classRoom))].sort();
            classroomSelect.innerHTML = '<option value="">-- ເລືອກຫ້ອງ --</option>' + classRooms.map(c => `<option value="${c}">${c}</option>`).join('');

            // Update subjects based on selected grade
            const subjects = getSubjectsForGrade(selectedGrade);
            subjectSelect.innerHTML = '<option value="">-- ເລືອກວິຊາ --</option>' + subjects.map(s => `<option value="${s}">${s}</option>`).join('');
        });

        // Form submit
        document.getElementById('add-schedule-form')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const teacherId = document.getElementById('schedule-teacher').value;
            const grade = document.getElementById('schedule-grade').value;
            const classRoom = document.getElementById('schedule-classroom').value;
            const subjectId = document.getElementById('schedule-subject').value;

            if (!teacherId || !grade || !classRoom || !subjectId) {
                alert('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ');
                return;
            }

            // Check for conflicts
            const schedule = AppState.get('schedule') || [];
            const conflict = schedule.find(s =>
                s.day === this.selectedDay &&
                s.period === periodId &&
                s.grade === grade &&
                s.classRoom === classRoom
            );

            if (conflict) {
                alert('ຊັ້ນຮຽນນີ້ມີວິຊາໃນຊົ່ວໂມງນີ້ແລ້ວ');
                return;
            }

            // Create new schedule item
            const newItem = {
                id: `sch_${Date.now()}`,
                day: this.selectedDay,
                period: periodId,
                startTime: period.startTime,
                endTime: period.endTime,
                grade,
                classRoom,
                teacherId,
                subjectId
            };

            const updatedSchedule = [...schedule, newItem];
            AppState.setSchedule(updatedSchedule);

            Modal.close();
            Router.render();
        });
    },

    // Edit Schedule Item
    editItem(id) {
        const schedule = AppState.get('schedule') || [];
        const item = schedule.find(s => s.id === id);
        if (!item) return;

        const teachers = AppState.get('teachers') || [];
        const students = AppState.get('students') || [];
        const grades = AppState.get('grades') || [];
        const periodConfig = AppState.get('periodConfig') || DEFAULT_PERIOD_CONFIG;
        const gradeSubjects = AppState.get('gradeSubjects') || {};

        const period = periodConfig.find(p => p.id === item.period);
        const getSubjectsForGrade = (grade) => gradeSubjects[grade] || INITIAL_SUBJECTS;
        const classRooms = [...new Set(students.filter(s => s.grade === item.grade).map(s => s.classRoom))].sort();

        const content = `
            <div class="px-6 py-4 border-b flex justify-between items-center">
                <h3 class="text-lg font-bold">ແກ້ໄຂວິຊາເຮຽນ</h3>
                <button id="close-edit-schedule" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div class="p-6">
                <form id="edit-schedule-form" class="space-y-4">
                    <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
                        <div class="flex items-center text-blue-700 dark:text-blue-400">
                            <i data-lucide="clock" class="w-4 h-4 mr-2"></i>
                            <span class="font-bold">${escapeHtml(period?.name || 'Unknown')}</span>
                            <span class="ml-2 text-blue-500">(${item.startTime} - ${item.endTime})</span>
                        </div>
                        <div class="mt-1 text-blue-600 dark:text-blue-300">ວັນ: ${item.day}</div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຄູສອນ</label>
                        <select id="edit-schedule-teacher" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
                            ${teachers.map(t => `<option value="${t.id}" ${t.id === item.teacherId ? 'selected' : ''}>${t.firstName} ${t.lastName} (${t.subjectSpecialty})</option>`).join('')}
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຊັ້ນຮຽນ</label>
                            <select id="edit-schedule-grade" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
                                ${grades.map(g => `<option value="${g}" ${g === item.grade ? 'selected' : ''}>${g}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ຫ້ອງຮຽນ</label>
                            <select id="edit-schedule-classroom" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
                                ${classRooms.map(c => `<option value="${c}" ${c === item.classRoom ? 'selected' : ''}>${c}</option>`).join('')}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ວິຊາ</label>
                        <select id="edit-schedule-subject" class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500">
                            ${getSubjectsForGrade(item.grade).map(s => `<option value="${s}" ${s === item.subjectId ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                    </div>

                    <div class="flex gap-2 pt-2">
                        <button type="button" id="delete-schedule" class="px-4 py-2.5 bg-rose-100 text-rose-600 rounded-lg hover:bg-rose-200 font-medium">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                        <button type="button" id="cancel-edit-schedule" class="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 font-medium">
                            ຍົກເລີກ
                        </button>
                        <button type="submit" class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            ບັນທຶກ
                        </button>
                    </div>
                </form>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-md' });
        refreshIcons();

        // Close buttons
        document.getElementById('close-edit-schedule')?.addEventListener('click', () => Modal.close());
        document.getElementById('cancel-edit-schedule')?.addEventListener('click', () => Modal.close());

        // Grade change handlers
        const gradeSelect = document.getElementById('edit-schedule-grade');
        const classroomSelect = document.getElementById('edit-schedule-classroom');
        const subjectSelect = document.getElementById('edit-schedule-subject');

        gradeSelect?.addEventListener('change', () => {
            const selectedGrade = gradeSelect.value;

            // Update classrooms
            const newClassRooms = [...new Set(students.filter(s => s.grade === selectedGrade).map(s => s.classRoom))].sort();
            classroomSelect.innerHTML = newClassRooms.map(c => `<option value="${c}">${c}</option>`).join('');

            // Update subjects
            const subjects = getSubjectsForGrade(selectedGrade);
            subjectSelect.innerHTML = subjects.map(s => `<option value="${s}">${s}</option>`).join('');
        });

        // Delete button
        document.getElementById('delete-schedule')?.addEventListener('click', () => {
            if (confirm('ຕ້ອງການລຶບວິຊານີ້ອອກຈາກຕາຕະລາງ?')) {
                const updatedSchedule = schedule.filter(s => s.id !== id);
                AppState.setSchedule(updatedSchedule);
                Modal.close();
                Router.render();
            }
        });

        // Form submit
        document.getElementById('edit-schedule-form')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const teacherId = document.getElementById('edit-schedule-teacher').value;
            const grade = document.getElementById('edit-schedule-grade').value;
            const classRoom = document.getElementById('edit-schedule-classroom').value;
            const subjectId = document.getElementById('edit-schedule-subject').value;

            if (!teacherId || !grade || !classRoom || !subjectId) {
                alert('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ');
                return;
            }

            // Check for conflicts (excluding current item)
            const conflict = schedule.find(s =>
                s.id !== id &&
                s.day === item.day &&
                s.period === item.period &&
                s.grade === grade &&
                s.classRoom === classRoom
            );

            if (conflict) {
                alert('ຊັ້ນຮຽນນີ້ມີວິຊາໃນຊົ່ວໂມງນີ້ແລ້ວ');
                return;
            }

            // Update schedule item
            const updatedSchedule = schedule.map(s => {
                if (s.id === id) {
                    return { ...s, teacherId, grade, classRoom, subjectId };
                }
                return s;
            });

            AppState.setSchedule(updatedSchedule);
            Modal.close();
            Router.render();
        });
    },

    exportCSV() { const schedule = AppState.get('schedule') || []; const teachers = AppState.get('teachers') || []; const sorted = [...schedule].sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.period - b.period); ExportService.exportToCSV('Schedule_List', ['Day', 'Time', 'Grade', 'Class', 'Subject', 'Teacher'], sorted.map(s => [s.day, `${s.startTime}-${s.endTime}`, s.grade, s.classRoom, s.subjectId, teachers.find(t => t.id === s.teacherId)?.firstName || 'Unknown'])); },
    exportPDF() { const schedule = AppState.get('schedule') || []; const teachers = AppState.get('teachers') || []; const sorted = [...schedule].sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.period - b.period); ExportService.exportToPDF('Schedule_List', 'Class Schedule Master List', ['Day', 'Time', 'Grade', 'Class', 'Subject', 'Teacher'], sorted.map(s => [s.day, `${s.startTime}-${s.endTime}`, s.grade, s.classRoom, s.subjectId, teachers.find(t => t.id === s.teacherId)?.firstName || 'Unknown'])); }
};
Router.register('schedules', c => SchedulesPage.render(c));

