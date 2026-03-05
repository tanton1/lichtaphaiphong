import { useState, useEffect } from 'react';
import type { Student, Trainer, Schedule, Warning } from './types';
import { generateSchedule } from './utils/scheduler';
import { loadDataFromFirebase, saveDataToFirebase } from './firebase';
import StudentForm from './components/StudentForm';
import PTSchedule from './components/PTSchedule';
import StudentList from './components/StudentList';
import TrainerList from './components/TrainerList';
import { CalendarDays, Users, UserPlus, Play, Activity, Dumbbell, RotateCcw, Trash2 } from 'lucide-react';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [schedule, setSchedule] = useState<Schedule>({});
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [activeTab, setActiveTab] = useState<'register' | 'dashboard' | 'students' | 'trainers'>('register');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from Firebase
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await loadDataFromFirebase();
        if (data) {
          if (data.students) setStudents(data.students);
          if (data.trainers) setTrainers(data.trainers);
          if (data.schedule) setSchedule(data.schedule);
          if (data.warnings) setWarnings(data.warnings);
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu từ Firebase:", err);
      } finally {
        setIsLoaded(true);
      }
    };
    loadData();
  }, []);

  // Save to Firebase
  useEffect(() => {
    if (isLoaded) {
      saveDataToFirebase({ students, trainers, schedule, warnings });
    }
  }, [students, trainers, schedule, warnings, isLoaded]);

  const handleAddStudent = (student: Student) => {
    if (editingStudent) {
      setStudents(students.map(s => s.id === student.id ? student : s));
      setEditingStudent(null);
      setActiveTab('students');
    } else {
      setStudents([...students, student]);
      alert('Đăng ký thành công!');
    }
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setActiveTab('register');
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
    const newSchedule = { ...schedule };
    Object.keys(newSchedule).forEach(slot => {
      newSchedule[slot] = newSchedule[slot].filter(e => e.studentId !== id);
    });
    setSchedule(newSchedule);
    setWarnings(warnings.filter(w => w.studentId !== id));
  };

  const handleAddTrainer = (name: string) => {
    const id = Date.now().toString();
    setTrainers([...trainers, { id, name }]);
  };

  const handleDeleteTrainer = (id: string) => {
    setTrainers(trainers.filter(t => t.id !== id));
    const newSchedule = { ...schedule };
    Object.keys(newSchedule).forEach(slot => {
      newSchedule[slot] = newSchedule[slot].filter(e => e.trainerId !== id);
    });
    setSchedule(newSchedule);
  };

  const handleRunAlgorithm = () => {
    const { schedule: newSchedule, warnings: newWarnings } = generateSchedule(students, trainers);
    setSchedule(newSchedule);
    setWarnings(newWarnings);
    setActiveTab('dashboard');
  };

  const handleResetSchedule = () => {
    if (window.confirm('Bạn có chắc muốn xóa kết quả xếp lịch hiện tại? Danh sách học viên và PT vẫn được giữ nguyên.')) {
      setSchedule({});
      setWarnings([]);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('CẢNH BÁO: Bạn sẽ xóa TOÀN BỘ dữ liệu học viên, PT và lịch. Không thể hoàn tác!')) {
      setStudents([]);
      setTrainers([]);
      setSchedule({});
      setWarnings([]);
      setActiveTab('register');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-pink-500/30">
      <header className="bg-zinc-900/80 backdrop-blur-md shadow-lg border-b border-zinc-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center justify-between w-full md:w-auto gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]">
                <Activity size={32} strokeWidth={2.5} className="md:w-9 md:h-9" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-2xl md:text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-fuchsia-400 drop-shadow-[0_0_10px_rgba(236,72,153,0.6)] leading-none">
                  AURA
                </span>
                <span className="text-[9px] md:text-[10px] font-bold text-white tracking-[0.3em] mt-1 leading-none">
                  +FITNESS+
                </span>
              </div>
            </div>

            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={handleResetSchedule}
                disabled={Object.keys(schedule).length === 0}
                className="flex items-center justify-center w-10 h-10 bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 text-zinc-300 rounded-full font-bold transition-all active:scale-95"
              >
                <RotateCcw size={18} />
              </button>
              <button
                onClick={handleClearAll}
                disabled={students.length === 0 && trainers.length === 0}
                className="flex items-center justify-center w-10 h-10 bg-red-950/50 hover:bg-red-900/50 text-red-400 disabled:bg-zinc-900 disabled:text-zinc-600 rounded-full font-bold transition-all active:scale-95 border border-red-900/30"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          <div className="flex w-full md:w-auto items-center justify-between md:justify-end gap-2">
            <div className="hidden md:flex gap-2">
              <button
                onClick={handleResetSchedule}
                disabled={Object.keys(schedule).length === 0}
                className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 text-zinc-300 px-4 py-2.5 rounded-full font-bold transition-all active:scale-95 text-sm"
              >
                <RotateCcw size={18} />
                <span>Reset Lịch</span>
              </button>
              <button
                onClick={handleClearAll}
                disabled={students.length === 0 && trainers.length === 0}
                className="flex items-center gap-2 bg-red-950/50 hover:bg-red-900/50 text-red-400 disabled:bg-zinc-900 disabled:text-zinc-600 px-4 py-2.5 rounded-full font-bold transition-all active:scale-95 text-sm border border-red-900/30"
              >
                <Trash2 size={18} />
                <span>Xóa Tất Cả</span>
              </button>
            </div>

            <button
              onClick={handleRunAlgorithm}
              disabled={students.length === 0 || trainers.length === 0}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white px-6 py-3 md:py-2.5 rounded-full font-bold shadow-[0_0_15px_rgba(236,72,153,0.4)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] disabled:shadow-none transition-all active:scale-95 uppercase tracking-wide text-sm md:ml-2"
            >
              <Play size={18} fill="currentColor" />
              Xếp Lịch Ngay
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex overflow-x-auto hide-scrollbar gap-2 bg-zinc-900/50 p-1.5 rounded-2xl mb-8 w-full max-w-2xl mx-auto sm:mx-0 border border-zinc-800/50 snap-x">
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-none snap-start min-w-[120px] flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'register' ? 'bg-zinc-800 text-pink-400 shadow-md border border-zinc-700/50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
          >
            <UserPlus size={18} />
            Đăng ký
          </button>
          <button
            onClick={() => setActiveTab('trainers')}
            className={`flex-none snap-start min-w-[120px] flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'trainers' ? 'bg-zinc-800 text-pink-400 shadow-md border border-zinc-700/50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
          >
            <Dumbbell size={18} />
            PT
            {trainers.length > 0 && (
              <span className={`py-0.5 px-2 rounded-full text-xs ${activeTab === 'trainers' ? 'bg-pink-500/20 text-pink-400' : 'bg-zinc-800 text-zinc-300'}`}>
                {trainers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-none snap-start min-w-[120px] flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-zinc-800 text-pink-400 shadow-md border border-zinc-700/50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
          >
            <CalendarDays size={18} />
            Lịch PT
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex-none snap-start min-w-[120px] flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'students' ? 'bg-zinc-800 text-pink-400 shadow-md border border-zinc-700/50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
          >
            <Users size={18} />
            Học viên
            {students.length > 0 && (
              <span className={`py-0.5 px-2 rounded-full text-xs ${activeTab === 'students' ? 'bg-pink-500/20 text-pink-400' : 'bg-zinc-800 text-zinc-300'}`}>
                {students.length}
              </span>
            )}
          </button>
        </div>

        <div className="transition-all duration-300">
          {activeTab === 'register' && (
            <div className="max-w-4xl mx-auto">
              <StudentForm
                onSave={handleAddStudent}
                initialData={editingStudent}
                onCancelEdit={() => {
                  setEditingStudent(null);
                  setActiveTab('students');
                }}
              />
            </div>
          )}

          {activeTab === 'trainers' && (
            <div className="max-w-4xl mx-auto">
              <TrainerList
                trainers={trainers}
                onAdd={handleAddTrainer}
                onDelete={handleDeleteTrainer}
              />
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div>
              <PTSchedule schedule={schedule} students={students} trainers={trainers} />
            </div>
          )}

          {activeTab === 'students' && (
            <div className="max-w-4xl mx-auto">
              <StudentList
                students={students}
                schedule={schedule}
                warnings={warnings}
                onDelete={handleDeleteStudent}
                onEdit={handleEditStudent}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
