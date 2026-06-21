import React, { useState, useMemo } from 'react';
import { useAppContext } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Bell } from 'lucide-react';
import { Schedule } from '../types';
// @ts-ignore
import * as JapaneseHolidays from 'japanese-holidays';

export default function CalendarView() {
  const { transactions, schedules, addSchedule, updateSchedule, deleteSchedule, categories } = useAppContext();
  const { showToast } = useToast();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleAmount, setScheduleAmount] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const startDay = getDay(startOfMonth(currentDate));

  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !scheduleTitle) return;

    try {
      const newSchedule: Omit<Schedule, 'id' | 'userId'> = {
        title: scheduleTitle,
        amount: scheduleAmount ? Number(scheduleAmount) : 0,
        date: format(selectedDate, 'yyyy-MM-dd'),
        isPaid: false,
        category: categories.length > 0 ? categories[0] : ''
      };
      if (scheduleTime) {
        newSchedule.time = scheduleTime;
      }

      await addSchedule(newSchedule);

      setScheduleTitle('');
      setScheduleAmount('');
      setScheduleTime('');
      setShowScheduleForm(false);
      showToast('予定を追加しました');
    } catch (error) {
      console.error(error);
      showToast('予定の追加に失敗しました', 'error');
    }
  };

  const handleToggleSchedule = async (id: string, isPaid: boolean) => {
    try {
      await updateSchedule(id, { isPaid: !isPaid });
      showToast(!isPaid ? '済になりました' : '未になりました');
    } catch (error) {
      console.error(error);
      showToast('更新に失敗しました', 'error');
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await deleteSchedule(id);
      showToast('削除しました');
    } catch (error) {
      console.error(error);
      showToast('削除に失敗しました', 'error');
    }
  };

  const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
  const selectedDayTransactions = transactions.filter(t => t.date === selectedDateStr);
  const selectedDaySchedules = schedules.filter(s => s.date === selectedDateStr);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-end justify-between border-b-2 border-natural-border pb-3 mb-6">
        <h2 className="text-lg font-bold text-natural-primary font-serif border-l-4 border-natural-accent pl-3">
          支払・予定カレンダー
        </h2>
      </div>

      {/* Calendar Component */}
      <div className="bg-white rounded-[16px] shadow-card md:p-6 border border-natural-light-border overflow-hidden">
        <div className="flex items-center justify-between p-4 md:p-0 md:mb-4">
          <button onClick={handlePrevMonth} className="p-2 bg-[#4A5D23] text-white hover:bg-[#3d4d1d] md:bg-transparent md:text-natural-sand md:hover:bg-natural-bg rounded md:rounded-full transition shadow-sm md:shadow-none min-w-[3rem] flex justify-center"><ChevronLeft className="w-5 h-5" /></button>
          <span className="font-bold font-serif text-lg text-natural-primary">{format(currentDate, 'yyyy年 M月')}</span>
          <button onClick={handleNextMonth} className="p-2 bg-[#4A5D23] text-white hover:bg-[#3d4d1d] md:bg-transparent md:text-natural-sand md:hover:bg-natural-bg rounded md:rounded-full transition shadow-sm md:shadow-none min-w-[3rem] flex justify-center"><ChevronRight className="w-5 h-5" /></button>
        </div>

        {/* Desktop Grid View */}
        <div className="hidden md:grid grid-cols-7 gap-1">
          {['日', '月', '火', '水', '木', '金', '土'].map((d, i) => {
            let colorClass = "text-natural-sand";
            if (i === 0) colorClass = "text-red-400";
            if (i === 6) colorClass = "text-blue-400";
            return (
              <div key={d} className={`text-xs sm:text-sm text-center py-2 font-bold ${colorClass}`}>
                {d}
              </div>
            );
          })}
          
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[70px] sm:min-h-[120px]"></div>
          ))}
          
          {daysInMonth.map((day, i) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayTrans = transactions.filter(t => t.date === dateStr);
            const daySchedules = schedules.filter(s => s.date === dateStr);
            
            const income = dayTrans.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
            const expense = dayTrans.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
            const hasSchedule = daySchedules.length > 0;

            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            
            const isHoliday = JapaneseHolidays.isHoliday(day);
            const isSunday = day.getDay() === 0;
            const isSaturday = day.getDay() === 6;
            
            let dateColorClass = "text-natural-text";
            if (isHoliday || isSunday) {
              dateColorClass = "text-red-500";
            } else if (isSaturday) {
              dateColorClass = "text-blue-500";
            }

            return (
              <div 
                key={day.toISOString()} 
                onClick={() => setSelectedDate(day)}
                className={`min-h-[85px] sm:min-h-[120px] border border-natural-light-border rounded-lg p-1 md:p-1.5 flex flex-col relative cursor-pointer font-sans transition-all overflow-hidden
                  ${isSelected ? 'ring-2 ring-natural-accent border-transparent' : 'hover:border-natural-sand'} 
                  ${isToday ? 'bg-[#FDFCF8] border-natural-accent' : ''}
                  ${hasSchedule ? 'bg-[#F8F9F0]' : ''}
                `}
              >
                <div className={`text-base sm:text-lg font-bold leading-none mb-1 ${dateColorClass}`}>
                  {format(day, 'd')}
                </div>
                <div className="flex-1 space-y-0.5 text-[9px] sm:text-sm text-right">
                  {income > 0 && <div className="text-natural-leaf font-serif opacity-90 truncate leading-tight">+{income.toLocaleString()}</div>}
                  {expense > 0 && <div className="text-natural-value font-serif opacity-90 truncate leading-tight">-{expense.toLocaleString()}</div>}
                </div>
                {hasSchedule && (
                  <div className="mt-auto flex flex-col w-full gap-[2px]">
                    {daySchedules.slice(0, 3).map((schedule) => (
                      <div key={schedule.id} className="flex items-center gap-1 w-full justify-start px-0.5 relative z-10">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleToggleSchedule(schedule.id, schedule.isPaid); }}
                          className="shrink-0 flex items-center justify-center min-w-[12px] h-[12px] hover:bg-natural-bg rounded cursor-pointer pointer-events-auto"
                        >
                          {schedule.isPaid ? (
                            <span className="text-[10px] sm:text-[11px] text-natural-leaf leading-none font-bold w-full text-center">✔</span>
                          ) : (
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full border-[1.5px] border-natural-leaf block"></span>
                          )}
                        </button>
                        <div className={`flex-1 flex text-[8.5px] sm:text-[11px] text-[#5C4033] font-bold whitespace-nowrap overflow-hidden text-ellipsis leading-tight pointer-events-none items-baseline gap-0.5 sm:gap-1 ${schedule.isPaid ? 'opacity-50 line-through' : ''}`}>
                          {schedule.time && <span className="opacity-70 font-serif shrink-0">{schedule.time}</span>}
                          <span className="truncate">{schedule.title}</span>
                          {schedule.amount > 0 && <span className="font-serif text-natural-value shrink-0 opacity-90 hidden sm:inline-block">¥{schedule.amount.toLocaleString()}</span>}
                        </div>
                      </div>
                    ))}
                    {daySchedules.length > 3 && (
                      <span className="text-[8.5px] sm:text-[10px] text-natural-leaf font-bold leading-none pointer-events-none mt-0.5">他 {daySchedules.length - 3}件</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Vertical List View */}
        <div className="flex md:hidden flex-col border-t border-natural-light-border bg-white pb-safe">
          {daysInMonth.map((day, i) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayTrans = transactions.filter(t => t.date === dateStr);
            const daySchedules = schedules.filter(s => s.date === dateStr);
            
            const income = dayTrans.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
            const expense = dayTrans.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
            
            const isToday = isSameDay(day, new Date());
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isHoliday = JapaneseHolidays.isHoliday(day);
            const isSunday = day.getDay() === 0;
            const isSaturday = day.getDay() === 6;
            
            let dateColorClass = "text-natural-text";
            if (isHoliday || isSunday) {
              dateColorClass = "text-red-500";
            } else if (isSaturday) {
              dateColorClass = "text-blue-500";
            }

            const dayNames = ['日', '月', '火', '水', '木', '金', '土'];

            return (
              <div 
                key={`mobile-${day.toISOString()}`}
                onClick={() => setSelectedDate(day)}
                className={`flex border-b border-natural-light-border min-h-[60px] cursor-pointer transition-colors ${isSelected ? 'bg-natural-bg' : (isToday ? 'bg-[#FDFCF8]' : 'bg-white')}`}
              >
                <div className={`w-16 flex-none flex flex-row items-start justify-center pt-3 font-bold ${dateColorClass}`}>
                  <span className="text-base mr-1">{format(day, 'd')}</span>
                  <span className="text-xs mt-[3px]">({dayNames[day.getDay()]})</span>
                </div>
                
                <div className="flex-1 py-3 pr-4 flex flex-col justify-center">
                  {daySchedules.length === 0 && dayTrans.length === 0 ? (
                    <div className="text-natural-sand/50 text-sm">---</div>
                  ) : (
                    <div className="space-y-[6px]">
                      {daySchedules.map((schedule) => (
                        <div key={schedule.id} className="text-sm font-bold text-natural-primary leading-tight flex items-start gap-1 relative z-10">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleToggleSchedule(schedule.id, schedule.isPaid); }}
                            className="shrink-0 flex items-center justify-center w-5 h-5 -ml-1 hover:bg-natural-bg rounded cursor-pointer pointer-events-auto"
                          >
                            {schedule.isPaid ? (
                              <span className="text-[14px] text-natural-leaf leading-none text-center">✔</span>
                            ) : (
                              <span className="w-2 h-2 rounded-full border-[1.5px] border-natural-leaf block"></span>
                            )}
                          </button>
                          <div className={`pt-0.5 ${schedule.isPaid ? 'opacity-50 line-through' : ''}`}>
                            {schedule.time && <span className="mr-2 text-natural-sand font-serif">{schedule.time}</span>}
                            <span>{schedule.title}</span>
                          </div>
                        </div>
                      ))}
                      {(income > 0 || expense > 0) && (
                        <div className="flex gap-3 text-xs mt-1 ml-4 border-t border-dashed border-natural-border pt-1">
                          {income > 0 && <span className="text-natural-leaf font-serif opacity-90">+{income.toLocaleString()}</span>}
                          {expense > 0 && <span className="text-natural-value font-serif opacity-90">-{expense.toLocaleString()}</span>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details Section */}
      {selectedDate && (
        <div className="bg-natural-paper rounded-[16px] shadow-paper border border-natural-border p-6 mt-6">
          <div className="flex items-center justify-between mb-4 border-b border-dashed border-natural-accent pb-3">
            <h3 className="text-xl font-bold text-[#5C4033] font-serif">{format(selectedDate, 'M月d日')}の記録</h3>
            <button 
              onClick={() => setShowScheduleForm(!showScheduleForm)}
              className="text-sm px-4 py-2 bg-white border border-natural-border text-natural-sand rounded shadow-sm font-bold hover:bg-natural-bg transition"
            >
              {showScheduleForm ? 'キャンセル' : '予定を追加'}
            </button>
          </div>

          {showScheduleForm && (
             <form onSubmit={handleAddSchedule} className="mb-6 bg-white p-4 rounded-lg border border-natural-light-border space-y-4">
               <div>
                 <label className="block text-xs uppercase tracking-wider text-natural-sand mb-1">予定名 <span className="text-red-400">*</span></label>
                 <input type="text" value={scheduleTitle} onChange={e => setScheduleTitle(e.target.value)} required placeholder="歯医者、家賃など" className="w-full px-3 py-2 border border-natural-light-border rounded-md text-base focus:outline-none focus:border-natural-accent bg-white" />
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                   <label className="block text-xs uppercase tracking-wider text-natural-sand mb-1">時間 <span className="text-[10px] lowercase font-normal">※任意</span></label>
                   <input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="w-full px-3 py-2 border border-natural-light-border rounded-md text-base font-serif focus:outline-none focus:border-natural-accent bg-white" />
                 </div>
                 <div>
                   <label className="block text-xs uppercase tracking-wider text-natural-sand mb-1">金額 (¥) <span className="text-[10px] lowercase font-normal">※任意</span></label>
                   <input type="number" value={scheduleAmount} onChange={e => setScheduleAmount(e.target.value)} placeholder="0" className="w-full px-3 py-2 border border-natural-light-border rounded-md text-base font-serif focus:outline-none focus:border-natural-accent bg-white" />
                 </div>
               </div>
               <button type="submit" className="w-full py-3 bg-natural-accent text-white rounded font-bold text-base hover:opacity-90 active:scale-[0.98] transition-transform">
                 予定を記録する
               </button>
             </form>
          )}

          <div className="space-y-6">
            {/* Schedules */}
            <div>
              <h4 className="text-sm uppercase tracking-wider text-natural-sand mb-2 font-bold">予定</h4>
              {selectedDaySchedules.length > 0 ? (
                <ul className="space-y-2">
                  {selectedDaySchedules.map(s => (
                    <li key={s.id} className={`p-4 rounded border flex items-center justify-between ${s.isPaid ? 'bg-natural-bg border-natural-light-border opacity-70' : 'bg-white border-natural-accent/30'}`}>
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={s.isPaid} 
                          onChange={() => handleToggleSchedule(s.id, s.isPaid)}
                          className="w-5 h-5 text-natural-leaf rounded border-natural-border focus:ring-natural-leaf"
                        />
                        <div className="flex flex-col">
                          <span className={`text-base font-bold transition-all ${s.isPaid ? 'line-through text-natural-sand' : 'text-[#5C4033]'}`}>{s.title}</span>
                          {s.time && <span className="text-xs text-natural-sand font-serif">{s.time}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {s.amount > 0 && <span className="font-serif font-bold text-lg text-natural-value">¥{s.amount.toLocaleString()}</span>}
                        <button onClick={() => handleDeleteSchedule(s.id)} className="text-natural-sand hover:text-red-400 p-1.5 rounded transition"><Plus className="w-5 h-5 rotate-45" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-natural-sand italic">この日の予定はありません。</p>
              )}
            </div>

            {/* Transactions */}
            <div>
              <h4 className="text-sm uppercase tracking-wider text-natural-sand mb-2 font-bold">入出金</h4>
              {selectedDayTransactions.length > 0 ? (
                <ul className="space-y-2">
                  {selectedDayTransactions.map(t => (
                    <li key={t.id} className="p-4 bg-white rounded border border-natural-light-border flex justify-between items-center text-base shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#5C4033]">{t.category}</span>
                      </div>
                      <span className={`font-serif font-bold text-lg ${t.type === 'expense' ? 'text-natural-value' : 'text-natural-leaf'}`}>
                        {t.type === 'expense' ? '-' : '+'}¥{t.amount.toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-natural-sand italic">この日の記録はありません</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
