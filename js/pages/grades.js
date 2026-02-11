// Grades Page - Fixed for proper Google Sheets sync
const GradesPage = {
    selectedGrade: '',
    selectedMonth: 'General',
    saveStatus: 'idle',

    render(container) {
        const students = AppState.get('students') || [];
        const scores = AppState.get('scores') || [];
        const grades = AppState.get('grades') || [];
        const gradeSubjects = AppState.get('gradeSubjects') || {};
        const months = AppState.get('months') || MONTHS;
        const isAdmin = AppState.get('isAdmin');

        // Set default grade if not selected
        if (grades.length > 0 && !this.selectedGrade) {
            this.selectedGrade = grades[0];
        }

        // Get subjects for the current grade
        let currentSubjects = gradeSubjects[this.selectedGrade] || INITIAL_SUBJECTS;

        // Get students for the selected grade
        const gradeStudents = students.filter(s => s.grade === this.selectedGrade);

        // Build table data with scores
        const tableData = gradeStudents.map(student => {
            const record = scores.find(s => s.studentId === student.id);
            let displayScores = {};

            if (record) {
                // For General view, show the general scores
                // For specific month, show that month's scores
                if (this.selectedMonth === 'General') {
                    displayScores = record.scores || {};
                } else {
                    displayScores = (record.monthlyScores && record.monthlyScores[this.selectedMonth]) || {};
                }
            }

            // Calculate total and average
            let total = 0, count = 0;
            currentSubjects.forEach(sub => {
                const val = displayScores[sub];
                if (val !== undefined && val !== null && val !== '') {
                    total += Number(val);
                    count++;
                }
            });

            return {
                ...student,
                scores: displayScores,
                totalScore: total,
                averageScore: count > 0 ? total / count : 0,
                rank: 0
            };
        });

        // Calculate rankings
        const sortedByScore = [...tableData].sort((a, b) => b.totalScore - a.totalScore);
        let currentRank = 1;
        const rankMap = new Map();
        sortedByScore.forEach((item, i) => {
            if (i > 0 && item.totalScore < sortedByScore[i - 1].totalScore) {
                currentRank = i + 1;
            }
            rankMap.set(item.id, currentRank);
        });

        // Final sorted data
        const finalData = tableData
            .map(s => ({ ...s, rank: rankMap.get(s.id) || 0 }))
            .sort((a, b) => {
                if (a.classRoom !== b.classRoom) return a.classRoom.localeCompare(b.classRoom);
                return a.studentId.localeCompare(b.studentId);
            });

        // Render HTML
        container.innerHTML = `
            <div class="space-y-6">
                <!-- Header -->
                <div class="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4 bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border">
                    <div>
                        <h2 class="text-2xl font-bold flex items-center">
                            <i data-lucide="trophy" class="w-6 h-6 mr-3 text-yellow-500"></i>
                            ${t('grades_title')}
                        </h2>
                        <p class="text-sm text-slate-500 mt-1">
                            ${t('month_period')}: <span class="font-bold text-blue-600">${this.selectedMonth}</span>
                        </p>
                        <div class="mt-3 h-6">
                            ${this.saveStatus === 'saving' ? `
                                <span class="flex items-center text-blue-500 text-xs font-bold animate-pulse">
                                    <i data-lucide="loader-2" class="w-3 h-3 mr-1 animate-spin"></i>
                                    ${t('saving')}
                                </span>
                            ` : this.saveStatus === 'saved' ? `
                                <span class="flex items-center text-emerald-500 text-xs font-bold">
                                    <i data-lucide="check-circle-2" class="w-3 h-3 mr-1"></i>
                                    ${t('saved')}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="flex flex-wrap gap-3 items-end">
                        <div id="export-container">${ExportActions.render()}</div>
                        
                        ${isAdmin ? `
                            <button id="settings-btn" class="flex items-center px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 rounded-xl font-bold text-sm h-[46px] border">
                                <i data-lucide="settings" class="w-4 h-4 mr-2"></i>
                                ${t('settings_score')}
                            </button>
                        ` : ''}
                        
                        <div class="min-w-[180px]">
                            <label class="text-xs text-slate-400 font-bold ml-1 mb-1 block">${t('month_period')}</label>
                            <select id="month-select" class="w-full px-4 py-2.5 rounded-xl border outline-none font-bold bg-white dark:bg-slate-800">
                                <option value="General">General (ລວມ)</option>
                                ${months.map(m => `<option value="${m}" ${this.selectedMonth === m ? 'selected' : ''}>${m}</option>`).join('')}
                            </select>
                        </div>
                        
                        <div class="min-w-[180px]">
                            <label class="text-xs text-slate-400 font-bold ml-1 mb-1 block">${t('grade_level')}</label>
                            <select id="grade-select" class="w-full px-4 py-2.5 rounded-xl border outline-none font-bold bg-white dark:bg-slate-800">
                                ${grades.map(g => `<option value="${g}" ${this.selectedGrade === g ? 'selected' : ''}>${g}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Score Table -->
                <div class="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border overflow-hidden">
                    <div class="overflow-auto max-h-[calc(100vh-300px)]">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 dark:bg-slate-800 border-b">
                                    <th class="px-4 py-4 text-center border-r min-w-[60px] sticky left-0 z-20 bg-slate-50 dark:bg-slate-800">#</th>
                                    <th class="px-4 py-4 border-r min-w-[200px] sticky left-[60px] z-20 bg-slate-50 dark:bg-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">${t('first_name')}</th>
                                    ${currentSubjects.map(s => `
                                        <th class="px-2 py-4 min-w-[100px] border-r text-center text-xs font-bold sticky top-0 z-10 bg-slate-50 dark:bg-slate-800">${escapeHtml(s)}</th>
                                    `).join('')}
                                    <th class="px-4 py-4 min-w-[90px] text-center bg-blue-50 dark:bg-blue-900/30 border-l text-blue-600 font-bold sticky top-0 z-10">${t('total')}</th>
                                    <th class="px-4 py-4 min-w-[90px] text-center bg-purple-50 dark:bg-purple-900/30 border-l text-purple-600 font-bold sticky top-0 z-10">${t('average')}</th>
                                    <th class="px-4 py-4 min-w-[90px] text-center bg-yellow-50 dark:bg-yellow-900/30 border-l text-yellow-600 font-bold sticky top-0 z-10">${t('rank')}</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y">
                                ${finalData.map((s, i) => `
                                    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 group">
                                        <td class="px-4 py-3 text-center border-r sticky left-0 z-10 bg-white dark:bg-dark-surface group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40">${i + 1}</td>
                                        <td class="px-4 py-3 border-r sticky left-[60px] z-10 bg-white dark:bg-dark-surface group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                            <div class="font-bold">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</div>
                                            <div class="text-[10px] text-slate-500">${s.studentId} • ${t('classroom')} ${s.classRoom}</div>
                                        </td>
                                        ${currentSubjects.map(sub => {
            const val = s.scores[sub];
            const isLow = val !== undefined && val < 5;
            return `
                                                <td class="px-2 py-2 text-center border-r">
                                                    ${isAdmin ? `
                                                        <input 
                                                            type="number" 
                                                            min="0" 
                                                            max="10" 
                                                            step="0.5"
                                                            class="score-input w-14 text-center p-2 rounded-lg border font-bold outline-none ${isLow ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-slate-50 border-slate-200'}"
                                                            data-student="${s.id}"
                                                            data-subject="${sub}"
                                                            value="${val !== undefined ? val : ''}"
                                                            placeholder="-"
                                                        >
                                                    ` : `
                                                        <span class="font-mono font-bold ${isLow ? 'text-rose-500' : ''}">
                                                            ${val !== undefined ? val : '-'}
                                                        </span>
                                                    `}
                                                </td>
                                            `;
        }).join('')}
                                        <td class="px-4 py-3 text-center bg-blue-50/10 font-bold text-blue-600">${s.totalScore}</td>
                                        <td class="px-4 py-3 text-center bg-purple-50/10 font-bold text-purple-600">${s.averageScore.toFixed(2)}</td>
                                        <td class="px-4 py-3 text-center bg-yellow-50/10 font-bold">
                                            ${s.rank === 1 ? '🏆 1' : s.rank === 2 ? '🥈 2' : s.rank === 3 ? '🥉 3' : s.rank}
                                        </td>
                                    </tr>
                                `).join('')}
                                ${finalData.length === 0 ? `
                                    <tr>
                                        <td colspan="${currentSubjects.length + 5}" class="p-20 text-center text-slate-400">
                                            ${t('no_grades_data')}
                                        </td>
                                    </tr>
                                ` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        refreshIcons();
        this.bindEvents(currentSubjects, finalData);
    },

    bindEvents(currentSubjects, finalData) {
        // Grade selector
        document.getElementById('grade-select')?.addEventListener('change', e => {
            this.selectedGrade = e.target.value;
            Router.render();
        });

        // Month selector
        document.getElementById('month-select')?.addEventListener('change', e => {
            this.selectedMonth = e.target.value;
            Router.render();
        });

        // Settings button
        document.getElementById('settings-btn')?.addEventListener('click', () => this.showSettingsModal());

        // Export actions
        const exp = document.getElementById('export-container');
        if (exp) {
            ExportActions.bind(
                exp,
                () => this.exportCSV(currentSubjects, finalData),
                () => this.exportPDF(currentSubjects, finalData)
            );
        }

        // Score inputs - use debounce to avoid too many API calls
        document.querySelectorAll('.score-input').forEach(input => {
            input.addEventListener('change', e => {
                this.handleScoreChange(
                    e.target.dataset.student,
                    e.target.dataset.subject,
                    e.target.value
                );
            });
        });
    },

    handleScoreChange(studentId, subject, value) {
        if (!AppState.get('isAdmin')) return;

        // Parse value
        let numVal = value === '' ? null : Number(value);
        if (numVal !== null && numVal > 10) numVal = 10;
        if (numVal !== null && numVal < 0) numVal = 0;

        // Show saving status
        this.saveStatus = 'saving';

        // Clone scores array
        const scores = JSON.parse(JSON.stringify(AppState.get('scores') || []));

        // Find or create student score record
        let idx = scores.findIndex(s => s.studentId === studentId);
        if (idx === -1) {
            scores.push({
                studentId: studentId,
                scores: {},          // General scores
                monthlyScores: {}    // Scores per month
            });
            idx = scores.length - 1;
        }

        const record = scores[idx];

        // Initialize structures if needed
        if (!record.scores) record.scores = {};
        if (!record.monthlyScores) record.monthlyScores = {};

        // Save score based on selected month
        if (this.selectedMonth === 'General') {
            // Save to general scores
            if (numVal === null) {
                delete record.scores[subject];
            } else {
                record.scores[subject] = numVal;
            }
        } else {
            // Save to monthly scores
            if (!record.monthlyScores[this.selectedMonth]) {
                record.monthlyScores[this.selectedMonth] = {};
            }

            if (numVal === null) {
                delete record.monthlyScores[this.selectedMonth][subject];
            } else {
                record.monthlyScores[this.selectedMonth][subject] = numVal;
            }
        }

        // Save to state and Google Sheets
        AppState.setScores(scores);

        // Update UI with save confirmation
        setTimeout(() => {
            this.saveStatus = 'saved';
            Router.render();

            setTimeout(() => {
                this.saveStatus = 'idle';
            }, 2000);
        }, 500);
    },

    showSettingsModal() {
        const months = AppState.get('months') || MONTHS;
        const gradeSubjects = AppState.get('gradeSubjects') || {};
        const currentSubjects = gradeSubjects[this.selectedGrade] || INITIAL_SUBJECTS;
        const isAdmin = AppState.get('isAdmin');

        const content = `
            <div class="px-6 py-4 border-b flex justify-between items-center">
                <h3 class="text-lg font-bold">${t('score_settings_title')}</h3>
                <button id="close-settings-btn" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div class="p-6">
                <!-- Tabs -->
                <div class="flex border-b mb-4">
                    <button id="tab-subjects" class="px-4 py-2 font-bold text-blue-600 border-b-2 border-blue-600">
                        ${t('subjects_tab')}
                    </button>
                    <button id="tab-months" class="px-4 py-2 font-medium text-slate-500 hover:text-slate-700">
                        ${t('months_tab')}
                    </button>
                </div>
                
                <!-- Subjects Tab Content -->
                <div id="content-subjects">
                    <form id="add-subject-form" class="flex gap-2 mb-4">
                        <input 
                            type="text" 
                            id="new-subject-input"
                            placeholder="ເພີ່ມວິຊາໃໝ່..."
                            class="flex-1 p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                        <button type="submit" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">
                            <i data-lucide="plus" class="w-4 h-4"></i>
                        </button>
                    </form>
                    <div id="subjects-list" class="space-y-2 max-h-[300px] overflow-y-auto">
                        ${currentSubjects.map((s, i) => `
                            <div class="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl group hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors">
                                <span class="font-medium text-emerald-700 dark:text-emerald-400">${escapeHtml(s)}</span>
                                <div class="flex gap-1">
                                    <button data-action="edit-subject" data-index="${i}" data-value="${escapeHtml(s)}" class="p-1.5 text-slate-400 hover:text-blue-500 rounded" title="ແກ້ໄຂ">
                                        <i data-lucide="pencil" class="w-4 h-4"></i>
                                    </button>
                                    <button data-action="delete-subject" data-index="${i}" class="p-1.5 text-slate-400 hover:text-rose-500 rounded" title="ລຶບ">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                        ${currentSubjects.length === 0 ? '<p class="text-center text-slate-400 text-sm py-4">ບໍ່ມີວິຊາ</p>' : ''}
                    </div>
                    <p class="mt-3 text-xs text-slate-500">ວິຊາສຳລັບ: <span class="font-bold text-blue-600">${this.selectedGrade}</span></p>
                </div>
                
                <!-- Months Tab Content (Hidden by default) -->
                <div id="content-months" class="hidden">
                    <form id="add-month-form" class="flex gap-2 mb-4">
                        <input 
                            type="text" 
                            id="new-month-input"
                            placeholder="ເພີ່ມເດືອນໃໝ່..."
                            class="flex-1 p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                        <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            <i data-lucide="plus" class="w-4 h-4"></i>
                        </button>
                    </form>
                    <div id="months-list" class="space-y-2 max-h-[300px] overflow-y-auto">
                        ${months.map((m, i) => `
                            <div class="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl group hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                                <span class="font-medium text-blue-700 dark:text-blue-400">${escapeHtml(m)}</span>
                                <div class="flex gap-1">
                                    <button data-action="edit-month" data-index="${i}" data-value="${escapeHtml(m)}" class="p-1.5 text-slate-400 hover:text-blue-500 rounded" title="ແກ້ໄຂ">
                                        <i data-lucide="pencil" class="w-4 h-4"></i>
                                    </button>
                                    <button data-action="delete-month" data-index="${i}" class="p-1.5 text-slate-400 hover:text-rose-500 rounded" title="ລຶບ">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                        ${months.length === 0 ? '<p class="text-center text-slate-400 text-sm py-4">ບໍ່ມີເດືອນ</p>' : ''}
                    </div>
                </div>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-md' });
        refreshIcons();

        // Close button
        document.getElementById('close-settings-btn')?.addEventListener('click', () => Modal.close());

        // Tab switching
        const tabSubjects = document.getElementById('tab-subjects');
        const tabMonths = document.getElementById('tab-months');
        const contentSubjects = document.getElementById('content-subjects');
        const contentMonths = document.getElementById('content-months');

        tabSubjects?.addEventListener('click', () => {
            tabSubjects.classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
            tabSubjects.classList.remove('text-slate-500');
            tabMonths.classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
            tabMonths.classList.add('text-slate-500');
            contentSubjects.classList.remove('hidden');
            contentMonths.classList.add('hidden');
        });

        tabMonths?.addEventListener('click', () => {
            tabMonths.classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
            tabMonths.classList.remove('text-slate-500');
            tabSubjects.classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
            tabSubjects.classList.add('text-slate-500');
            contentMonths.classList.remove('hidden');
            contentSubjects.classList.add('hidden');
        });

        // Add Subject
        document.getElementById('add-subject-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('new-subject-input');
            const value = input.value.trim();
            if (value && !currentSubjects.includes(value)) {
                const updatedSubjects = [...currentSubjects, value];
                const allGradeSubjects = { ...gradeSubjects, [this.selectedGrade]: updatedSubjects };
                AppState.setGradeSubjects(allGradeSubjects);
                Modal.close();
                this.showSettingsModal();
                Router.render();
            } else if (currentSubjects.includes(value)) {
                alert('ວິຊານີ້ມີຢູ່ແລ້ວ');
            }
        });

        // Add Month
        document.getElementById('add-month-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('new-month-input');
            const value = input.value.trim();
            if (value && !months.includes(value)) {
                const updatedMonths = [...months, value];
                AppState.setMonths(updatedMonths);
                Modal.close();
                this.showSettingsModal();
                // Switch to months tab
                setTimeout(() => {
                    document.getElementById('tab-months')?.click();
                }, 100);
            } else if (months.includes(value)) {
                alert('ເດືອນນີ້ມີຢູ່ແລ້ວ');
            }
        });

        // Edit Subject buttons
        document.querySelectorAll('[data-action="edit-subject"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const oldValue = btn.dataset.value;
                this.showEditItemModal('subject', index, oldValue, currentSubjects, gradeSubjects);
            });
        });

        // Delete Subject buttons
        document.querySelectorAll('[data-action="delete-subject"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const subjectToDelete = currentSubjects[index];
                if (confirm(`ຕ້ອງການລຶບວິຊາ "${subjectToDelete}"?`)) {
                    const updatedSubjects = currentSubjects.filter((_, i) => i !== index);
                    const allGradeSubjects = { ...gradeSubjects, [this.selectedGrade]: updatedSubjects };
                    AppState.setGradeSubjects(allGradeSubjects);
                    Modal.close();
                    this.showSettingsModal();
                    Router.render();
                }
            });
        });

        // Edit Month buttons
        document.querySelectorAll('[data-action="edit-month"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const oldValue = btn.dataset.value;
                this.showEditItemModal('month', index, oldValue, months, null);
            });
        });

        // Delete Month buttons
        document.querySelectorAll('[data-action="delete-month"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const monthToDelete = months[index];
                if (confirm(`ຕ້ອງການລຶບເດືອນ "${monthToDelete}"?`)) {
                    const updatedMonths = months.filter((_, i) => i !== index);
                    AppState.setMonths(updatedMonths);
                    Modal.close();
                    this.showSettingsModal();
                    setTimeout(() => {
                        document.getElementById('tab-months')?.click();
                    }, 100);
                }
            });
        });
    },

    showEditItemModal(type, index, oldValue, items, gradeSubjects) {
        const isSubject = type === 'subject';
        const title = isSubject ? 'ແກ້ໄຂວິຊາ' : 'ແກ້ໄຂເດືອນ';
        const labelOld = isSubject ? 'ວິຊາເກົ່າ' : 'ເດືອນເກົ່າ';
        const labelNew = isSubject ? 'ວິຊາໃໝ່' : 'ເດືອນໃໝ່';
        const colorClass = isSubject ? 'emerald' : 'blue';

        const content = `
            <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <h3 class="text-lg font-bold">${title}</h3>
                <button id="close-edit-item-modal" class="text-slate-400 hover:text-slate-600">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            
            <div class="p-6">
                <form id="edit-item-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">${labelOld}</label>
                        <div class="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400">
                            ${escapeHtml(oldValue)}
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">${labelNew}</label>
                        <input 
                            type="text" 
                            id="edit-item-input"
                            value="${escapeHtml(oldValue)}"
                            class="w-full p-3 rounded-lg border dark:bg-slate-800 dark:border-slate-600 outline-none focus:ring-2 focus:ring-${colorClass}-500"
                        >
                    </div>
                    <div class="flex gap-2 pt-2">
                        <button type="button" id="cancel-edit-item" class="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 font-medium">
                            ຍົກເລີກ
                        </button>
                        <button type="submit" class="flex-1 px-4 py-2.5 bg-${colorClass}-600 text-white rounded-lg hover:bg-${colorClass}-700 font-medium">
                            ບັນທຶກການແກ້ໄຂ
                        </button>
                    </div>
                </form>
            </div>
        `;

        Modal.show(content, { maxWidth: 'max-w-sm' });
        refreshIcons();

        // Focus on input
        setTimeout(() => {
            const input = document.getElementById('edit-item-input');
            if (input) {
                input.focus();
                input.select();
            }
        }, 100);

        // Close button
        document.getElementById('close-edit-item-modal')?.addEventListener('click', () => {
            Modal.close();
            this.showSettingsModal();
            if (!isSubject) {
                setTimeout(() => {
                    document.getElementById('tab-months')?.click();
                }, 100);
            }
        });

        // Cancel button
        document.getElementById('cancel-edit-item')?.addEventListener('click', () => {
            Modal.close();
            this.showSettingsModal();
            if (!isSubject) {
                setTimeout(() => {
                    document.getElementById('tab-months')?.click();
                }, 100);
            }
        });

        // Form submit
        document.getElementById('edit-item-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('edit-item-input');
            const newValue = input.value.trim();

            if (!newValue) {
                alert(isSubject ? 'ກະລຸນາປ້ອນວິຊາ' : 'ກະລຸນາປ້ອນເດືອນ');
                return;
            }

            if (newValue !== oldValue && items.includes(newValue)) {
                alert(isSubject ? 'ວິຊານີ້ມີຢູ່ແລ້ວ' : 'ເດືອນນີ້ມີຢູ່ແລ້ວ');
                return;
            }

            if (isSubject) {
                const updatedSubjects = [...items];
                updatedSubjects[index] = newValue;
                const allGradeSubjects = { ...gradeSubjects, [this.selectedGrade]: updatedSubjects };
                AppState.setGradeSubjects(allGradeSubjects);
                Router.render();
            } else {
                const updatedMonths = [...items];
                updatedMonths[index] = newValue;
                AppState.setMonths(updatedMonths);
            }

            Modal.close();
            this.showSettingsModal();
            if (!isSubject) {
                setTimeout(() => {
                    document.getElementById('tab-months')?.click();
                }, 100);
            }
        });
    },

    exportCSV(currentSubjects, data) {
        const headers = ['No', 'ID', 'Name', 'Class', ...currentSubjects, 'Total', 'Avg', 'Rank'];
        const rows = data.map((s, i) => [
            i + 1,
            s.studentId,
            `${s.firstName} ${s.lastName}`,
            s.classRoom,
            ...currentSubjects.map(sub => s.scores[sub] !== undefined ? s.scores[sub] : ''),
            s.totalScore,
            s.averageScore.toFixed(2),
            s.rank
        ]);
        ExportService.exportToCSV(`Grades_${this.selectedGrade}_${this.selectedMonth}`, headers, rows);
    },

    exportPDF(currentSubjects, data) {
        const headers = ['No', 'ID', 'Name', 'Class', ...currentSubjects, 'Total', 'Avg', 'Rank'];
        const rows = data.map((s, i) => [
            i + 1,
            s.studentId,
            `${s.firstName} ${s.lastName}`,
            s.classRoom,
            ...currentSubjects.map(sub => s.scores[sub] !== undefined ? s.scores[sub] : ''),
            s.totalScore,
            s.averageScore.toFixed(2),
            s.rank
        ]);
        ExportService.exportToPDF(
            `Grades_${this.selectedGrade}_${this.selectedMonth}`,
            `Grade Report: ${this.selectedGrade} - ${this.selectedMonth}`,
            headers,
            rows,
            'landscape'
        );
    }
};

Router.register('grades', c => GradesPage.render(c));
