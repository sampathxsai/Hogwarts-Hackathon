// Mock data management for demo mode
// Handles schedules, enrollments, leave requests, etc.

interface Schedule {
  id: string;
  faculty_id: string;
  course: string;
  day: string;
  time: string;
  room: string;
  max_students: number;
  enrolled_count: number;
  status: 'pending' | 'approved' | 'denied';
  created_at: string;
}

interface Enrollment {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  faculty_id: string;
  faculty_name: string;
  course: string;
  enrolled_at: string;
  status: 'active' | 'dropped';
}

interface LeaveRequest {
  id: string;
  faculty_id: string;
  type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  substitute_assigned?: boolean;
  substitute_name?: string;
  created_at: string;
}

interface Faculty {
  id: string;
  name: string;
  email: string;
  enrolled_students: number;
  max_students: number;
}

const SCHEDULES_KEY = 'eduschedule_schedules';
const ENROLLMENTS_KEY = 'eduschedule_enrollments';
const LEAVE_REQUESTS_KEY = 'eduschedule_leave_requests';
const FACULTY_KEY = 'eduschedule_faculty';
const LEAVE_BALANCE_KEY = 'eduschedule_leave_balance';

// Initialize with demo data
const initializeDemoData = () => {
  if (!localStorage.getItem(SCHEDULES_KEY)) {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(ENROLLMENTS_KEY)) {
    localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(LEAVE_REQUESTS_KEY)) {
    localStorage.setItem(LEAVE_REQUESTS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(FACULTY_KEY)) {
    const demoFaculty: Faculty[] = [
      {
        id: 'demo-faculty-1',
        name: 'Demo Faculty',
        email: 'faculty@edu.com',
        enrolled_students: 0,
        max_students: 30
      }
    ];
    localStorage.setItem(FACULTY_KEY, JSON.stringify(demoFaculty));
  }
  if (!localStorage.getItem(LEAVE_BALANCE_KEY)) {
    localStorage.setItem(LEAVE_BALANCE_KEY, JSON.stringify({ 'demo-faculty-1': 12 }));
  }
};

initializeDemoData();

// Helper functions
const getSchedules = (): Schedule[] => {
  const data = localStorage.getItem(SCHEDULES_KEY);
  return data ? JSON.parse(data) : [];
};

const saveSchedules = (schedules: Schedule[]) => {
  localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
};

const getEnrollments = (): Enrollment[] => {
  const data = localStorage.getItem(ENROLLMENTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveEnrollments = (enrollments: Enrollment[]) => {
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(enrollments));
};

const getLeaveRequests = (): LeaveRequest[] => {
  const data = localStorage.getItem(LEAVE_REQUESTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveLeaveRequests = (requests: LeaveRequest[]) => {
  localStorage.setItem(LEAVE_REQUESTS_KEY, JSON.stringify(requests));
};

const getFaculty = (): Faculty[] => {
  const data = localStorage.getItem(FACULTY_KEY);
  return data ? JSON.parse(data) : [];
};

const saveFaculty = (faculty: Faculty[]) => {
  localStorage.setItem(FACULTY_KEY, JSON.stringify(faculty));
};

const getLeaveBalances = (): Record<string, number> => {
  const data = localStorage.getItem(LEAVE_BALANCE_KEY);
  return data ? JSON.parse(data) : {};
};

const saveLeaveBalances = (balances: Record<string, number>) => {
  localStorage.setItem(LEAVE_BALANCE_KEY, JSON.stringify(balances));
};

// Faculty Schedule Functions
export const createSchedule = async (scheduleData: Omit<Schedule, 'id' | 'enrolled_count' | 'status' | 'created_at'>) => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const schedules = getSchedules();
  
  // Check for conflicts
  const conflict = schedules.find(s => 
    s.day === scheduleData.day && 
    s.room === scheduleData.room && 
    s.time === scheduleData.time &&
    s.status === 'approved'
  );
  
  if (conflict) {
    return { success: false, error: 'Time/room conflict detected' };
  }
  
  const newSchedule: Schedule = {
    ...scheduleData,
    id: `schedule-${Date.now()}`,
    enrolled_count: 0,
    status: 'pending',
    created_at: new Date().toISOString()
  };
  
  schedules.push(newSchedule);
  saveSchedules(schedules);
  
  return { success: true, schedule: newSchedule };
};

export const getSchedulesByFaculty = async (facultyId: string) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const schedules = getSchedules();
  return schedules.filter(s => s.faculty_id === facultyId);
};

export const getAllApprovedSchedules = async () => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const schedules = getSchedules();
  return schedules.filter(s => s.status === 'approved');
};

export const updateScheduleStatus = async (scheduleId: string, status: 'approved' | 'denied') => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const schedules = getSchedules();
  const index = schedules.findIndex(s => s.id === scheduleId);
  
  if (index !== -1) {
    schedules[index].status = status;
    saveSchedules(schedules);
    return { success: true };
  }
  
  return { success: false, error: 'Schedule not found' };
};

// Enrollment Functions
export const enrollStudent = async (studentId: string, studentName: string, studentEmail: string, facultyId: string, facultyName: string, course: string) => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const enrollments = getEnrollments();
  const faculty = getFaculty();
  
  // Check if already enrolled
  const existing = enrollments.find(e => 
    e.student_id === studentId && 
    e.faculty_id === facultyId && 
    e.status === 'active'
  );
  
  if (existing) {
    return { success: false, error: 'Already enrolled with this faculty' };
  }
  
  // Check faculty limit
  const facultyMember = faculty.find(f => f.id === facultyId);
  if (facultyMember && facultyMember.enrolled_students >= facultyMember.max_students) {
    return { success: false, error: 'Faculty enrollment limit reached' };
  }
  
  const newEnrollment: Enrollment = {
    id: `enrollment-${Date.now()}`,
    student_id: studentId,
    student_name: studentName,
    student_email: studentEmail,
    faculty_id: facultyId,
    faculty_name: facultyName,
    course: course,
    enrolled_at: new Date().toISOString(),
    status: 'active'
  };
  
  enrollments.push(newEnrollment);
  saveEnrollments(enrollments);
  
  // Update faculty enrolled count
  if (facultyMember) {
    facultyMember.enrolled_students += 1;
    saveFaculty(faculty);
  }
  
  return { success: true, enrollment: newEnrollment };
};

export const getStudentEnrollments = async (studentId: string) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const enrollments = getEnrollments();
  return enrollments.filter(e => e.student_id === studentId && e.status === 'active');
};

export const getFacultyStudents = async (facultyId: string) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const enrollments = getEnrollments();
  return enrollments.filter(e => e.faculty_id === facultyId && e.status === 'active');
};

export const getAvailableFaculty = async () => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return getFaculty();
};

// Leave Request Functions
export const createLeaveRequest = async (leaveData: Omit<LeaveRequest, 'id' | 'status' | 'created_at'>) => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const requests = getLeaveRequests();
  const balances = getLeaveBalances();
  const faculty = getFaculty();
  
  // Calculate days
  const start = new Date(leaveData.start_date);
  const end = new Date(leaveData.end_date);
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  // Check balance
  const currentBalance = balances[leaveData.faculty_id] || 12;
  if (days > currentBalance) {
    return { success: false, error: 'Insufficient leave balance' };
  }
  
  // Get faculty name
  const facultyMember = faculty.find(f => f.id === leaveData.faculty_id);
  
  const newRequest: LeaveRequest & { faculty_name?: string; days_requested?: number } = {
    ...leaveData,
    id: `leave-${Date.now()}`,
    status: 'pending',
    created_at: new Date().toISOString(),
    faculty_name: facultyMember?.name || 'Unknown',
    days_requested: days
  };
  
  requests.push(newRequest);
  saveLeaveRequests(requests);
  
  return { success: true, request: newRequest };
};

export const getLeaveRequestsByFaculty = async (facultyId: string) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const requests = getLeaveRequests();
  return requests.filter(r => r.faculty_id === facultyId);
};

export const getAllLeaveRequests = async () => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return getLeaveRequests();
};

export const updateLeaveStatus = async (
  requestId: string, 
  status: 'approved' | 'denied', 
  substituteName?: string
) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const requests = getLeaveRequests();
  const index = requests.findIndex(r => r.id === requestId);
  
  if (index !== -1) {
    requests[index].status = status;
    if (status === 'approved' && substituteName) {
      requests[index].substitute_assigned = true;
      requests[index].substitute_name = substituteName;
      
      // Deduct from balance
      const balances = getLeaveBalances();
      const start = new Date(requests[index].start_date);
      const end = new Date(requests[index].end_date);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      balances[requests[index].faculty_id] = (balances[requests[index].faculty_id] || 12) - days;
      saveLeaveBalances(balances);
    }
    saveLeaveRequests(requests);
    return { success: true };
  }
  
  return { success: false, error: 'Leave request not found' };
};

export const getLeaveBalance = async (facultyId: string) => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const balances = getLeaveBalances();
  return balances[facultyId] || 12;
};

// Reset all data
export const resetAllData = () => {
  localStorage.removeItem(SCHEDULES_KEY);
  localStorage.removeItem(ENROLLMENTS_KEY);
  localStorage.removeItem(LEAVE_REQUESTS_KEY);
  localStorage.removeItem(FACULTY_KEY);
  localStorage.removeItem(LEAVE_BALANCE_KEY);
  initializeDemoData();
};