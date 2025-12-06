import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Initialize demo data
async function initializeDemoData() {
  try {
    // Check if demo users already exist
    const existingUsers = await kv.get('demo_users_initialized');
    if (existingUsers) return;

    // Create demo users
    const demoUsers = [
      {
        email: 'student@edu.com',
        password: 'password',
        role: 'student',
        name: 'John Student',
        department: 'Computer Science'
      },
      {
        email: 'faculty@edu.com',
        password: 'password',
        role: 'faculty',
        name: 'Dr. Jane Faculty',
        department: 'Computer Science'
      },
      {
        email: 'admin@edu.com',
        password: 'password',
        role: 'admin',
        name: 'Admin User',
        department: 'Administration'
      }
    ];

    for (const user of demoUsers) {
      const { data: authUser, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        user_metadata: { 
          name: user.name,
          role: user.role,
          department: user.department
        },
        email_confirm: true
      });

      if (authUser?.user) {
        await kv.set(`user_role:${authUser.user.id}`, user.role);
        await kv.set(`user_profile:${authUser.user.id}`, {
          id: authUser.user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          max_students: user.role === 'faculty' ? 30 : null,
          leave_balance: user.role === 'faculty' ? 12 : null
        });
      }
    }

    await kv.set('demo_users_initialized', true);
    console.log('Demo users initialized successfully');
  } catch (error) {
    console.error('Error initializing demo data:', error);
  }
}

// Helper function to verify user authorization
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    throw new Error('No authorization token provided');
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    throw new Error('Invalid authorization token');
  }

  return user;
}

// Routes
app.get('/make-server-525eb3bc/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// User registration
app.post('/make-server-525eb3bc/user/register', async (c) => {
  try {
    const { userId, email, name, role } = await c.req.json();
    
    if (!userId || !email || !name || !role) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Determine department based on role
    let department = 'General';
    if (role === 'faculty') {
      department = 'Computer Science'; // Default department for faculty
    } else if (role === 'admin') {
      department = 'Administration';
    }

    // Create user profile
    const userProfile = {
      id: userId,
      name,
      email,
      role,
      department,
      max_students: role === 'faculty' ? 30 : null,
      leave_balance: role === 'faculty' ? 12 : null,
      created_at: new Date().toISOString()
    };

    // Set user role and profile
    await kv.set(`user_role:${userId}`, role);
    await kv.set(`user_profile:${userId}`, userProfile);
    
    return c.json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Error registering user:', error);
    return c.json({ error: 'Failed to register user' }, 500);
  }
});

// Get user role
app.get('/make-server-525eb3bc/user-role/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    await verifyUser(c.req.raw);
    
    const role = await kv.get(`user_role:${userId}`);
    return c.json({ role: role || 'pending' });
  } catch (error) {
    console.error('Error fetching user role:', error);
    return c.json({ error: 'Failed to fetch user role' }, 500);
  }
});

// Get faculty list
app.get('/make-server-525eb3bc/faculty', async (c) => {
  try {
    await verifyUser(c.req.raw);
    
    const facultyProfiles = await kv.getByPrefix('user_profile:');
    const faculty = facultyProfiles
      .filter((profile: any) => profile.role === 'faculty')
      .map((profile: any) => ({
        id: profile.id,
        name: profile.name,
        department: profile.department,
        max_students: profile.max_students,
        enrolled_count: 0 // This would be calculated from enrollments
      }));

    return c.json({ faculty });
  } catch (error) {
    console.error('Error fetching faculty:', error);
    return c.json({ error: 'Failed to fetch faculty' }, 500);
  }
});

// Student enrollment with faculty
app.post('/make-server-525eb3bc/student/enroll', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    const { studentId, facultyId } = await c.req.json();
    
    // Check if already enrolled
    const existingEnrollment = await kv.get(`enrollment:${studentId}:${facultyId}`);
    if (existingEnrollment) {
      return c.json({ error: 'Already enrolled with this faculty' }, 400);
    }

    // Get faculty profile to check limits
    const facultyProfile = await kv.get(`user_profile:${facultyId}`);
    if (!facultyProfile) {
      return c.json({ error: 'Faculty not found' }, 404);
    }

    // Check enrollment count (simplified - in real app would query all enrollments)
    const enrollmentId = `enrollment:${studentId}:${facultyId}`;
    const enrollment = {
      id: enrollmentId,
      student_id: studentId,
      faculty_id: facultyId,
      faculty_name: facultyProfile.name,
      department: facultyProfile.department,
      enrolled_at: new Date().toISOString()
    };

    await kv.set(enrollmentId, enrollment);
    
    return c.json({ message: 'Enrolled successfully' });
  } catch (error) {
    console.error('Error enrolling student:', error);
    return c.json({ error: 'Failed to enroll student' }, 500);
  }
});

// Get student enrollments
app.get('/make-server-525eb3bc/student/enrollments/:studentId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const studentId = c.req.param('studentId');
    
    const allEnrollments = await kv.getByPrefix(`enrollment:${studentId}:`);
    
    return c.json({ enrollments: allEnrollments });
  } catch (error) {
    console.error('Error fetching student enrollments:', error);
    return c.json({ error: 'Failed to fetch enrollments' }, 500);
  }
});

// Get student schedule
app.get('/make-server-525eb3bc/student/schedule/:studentId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const studentId = c.req.param('studentId');
    
    // Get student's enrolled faculty
    const enrollments = await kv.getByPrefix(`enrollment:${studentId}:`);
    const facultyIds = enrollments.map((e: any) => e.faculty_id);
    
    // Get approved schedules for those faculty
    const allSchedules = await kv.getByPrefix('schedule:');
    const studentSchedules = allSchedules.filter((schedule: any) => 
      schedule.status === 'approved' && facultyIds.includes(schedule.faculty_id)
    );
    
    return c.json({ schedule: studentSchedules });
  } catch (error) {
    console.error('Error fetching student schedule:', error);
    return c.json({ error: 'Failed to fetch schedule' }, 500);
  }
});

// Create faculty schedule
app.post('/make-server-525eb3bc/faculty/schedule', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    const { course, day, time, room, max_students, faculty_id } = await c.req.json();
    
    // Check for time conflicts
    const existingSchedules = await kv.getByPrefix('schedule:');
    const conflicts = existingSchedules.filter((schedule: any) => 
      schedule.day === day && 
      schedule.time === time && 
      schedule.room === room &&
      schedule.status === 'approved'
    );
    
    if (conflicts.length > 0) {
      return c.json({ error: 'Time slot and room already occupied' }, 400);
    }

    const facultyProfile = await kv.get(`user_profile:${faculty_id}`);
    
    const scheduleId = `schedule:${Date.now()}:${faculty_id}`;
    const schedule = {
      id: scheduleId,
      course,
      day,
      time,
      room,
      max_students,
      faculty_id,
      faculty_name: facultyProfile?.name || 'Unknown',
      status: 'pending',
      created_at: new Date().toISOString()
    };

    await kv.set(scheduleId, schedule);
    
    return c.json({ message: 'Schedule request submitted successfully' });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return c.json({ error: 'Failed to create schedule' }, 500);
  }
});

// Get faculty schedules
app.get('/make-server-525eb3bc/faculty/schedules/:facultyId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const facultyId = c.req.param('facultyId');
    
    const allSchedules = await kv.getByPrefix('schedule:');
    const facultySchedules = allSchedules.filter((schedule: any) => 
      schedule.faculty_id === facultyId
    );
    
    return c.json({ schedules: facultySchedules });
  } catch (error) {
    console.error('Error fetching faculty schedules:', error);
    return c.json({ error: 'Failed to fetch schedules' }, 500);
  }
});

// Get faculty students
app.get('/make-server-525eb3bc/faculty/students/:facultyId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const facultyId = c.req.param('facultyId');
    
    const allEnrollments = await kv.getByPrefix('enrollment:');
    const facultyEnrollments = allEnrollments.filter((enrollment: any) => 
      enrollment.faculty_id === facultyId
    );
    
    // Get student profiles
    const students = [];
    for (const enrollment of facultyEnrollments) {
      const studentProfile = await kv.get(`user_profile:${enrollment.student_id}`);
      if (studentProfile) {
        students.push({
          ...studentProfile,
          enrolled_at: enrollment.enrolled_at
        });
      }
    }
    
    return c.json({ students });
  } catch (error) {
    console.error('Error fetching faculty students:', error);
    return c.json({ error: 'Failed to fetch students' }, 500);
  }
});

// Faculty leave request
app.post('/make-server-525eb3bc/faculty/leave-request', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    const { start_date, end_date, reason, type, faculty_id } = await c.req.json();
    
    // Calculate days requested
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const daysRequested = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // Check leave balance
    const facultyProfile = await kv.get(`user_profile:${faculty_id}`);
    if (!facultyProfile || facultyProfile.leave_balance < daysRequested) {
      return c.json({ error: 'Insufficient leave balance' }, 400);
    }

    const leaveId = `leave:${Date.now()}:${faculty_id}`;
    const leaveRequest = {
      id: leaveId,
      faculty_id,
      faculty_name: facultyProfile.name,
      type,
      start_date,
      end_date,
      reason,
      days_requested: daysRequested,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    await kv.set(leaveId, leaveRequest);
    
    return c.json({ message: 'Leave request submitted successfully' });
  } catch (error) {
    console.error('Error submitting leave request:', error);
    return c.json({ error: 'Failed to submit leave request' }, 500);
  }
});

// Get faculty leave requests
app.get('/make-server-525eb3bc/faculty/leave-requests/:facultyId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const facultyId = c.req.param('facultyId');
    
    const allLeaveRequests = await kv.getByPrefix('leave:');
    const facultyLeaveRequests = allLeaveRequests.filter((request: any) => 
      request.faculty_id === facultyId
    );
    
    return c.json({ requests: facultyLeaveRequests });
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    return c.json({ error: 'Failed to fetch leave requests' }, 500);
  }
});

// Get faculty leave balance
app.get('/make-server-525eb3bc/faculty/leave-balance/:facultyId', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const facultyId = c.req.param('facultyId');
    
    const facultyProfile = await kv.get(`user_profile:${facultyId}`);
    
    return c.json({ balance: facultyProfile?.leave_balance || 12 });
  } catch (error) {
    console.error('Error fetching leave balance:', error);
    return c.json({ error: 'Failed to fetch leave balance' }, 500);
  }
});

// Admin: Get schedule requests
app.get('/make-server-525eb3bc/admin/schedule-requests', async (c) => {
  try {
    await verifyUser(c.req.raw);
    
    const allSchedules = await kv.getByPrefix('schedule:');
    const pendingRequests = allSchedules.filter((schedule: any) => 
      schedule.status === 'pending'
    );
    
    return c.json({ requests: pendingRequests });
  } catch (error) {
    console.error('Error fetching schedule requests:', error);
    return c.json({ error: 'Failed to fetch schedule requests' }, 500);
  }
});

// Admin: Handle schedule action
app.post('/make-server-525eb3bc/admin/schedule-action', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const { scheduleId, action } = await c.req.json();
    
    const schedule = await kv.get(scheduleId);
    if (!schedule) {
      return c.json({ error: 'Schedule not found' }, 404);
    }

    schedule.status = action === 'approve' ? 'approved' : 'denied';
    schedule.updated_at = new Date().toISOString();
    
    await kv.set(scheduleId, schedule);
    
    return c.json({ message: `Schedule ${action}d successfully` });
  } catch (error) {
    console.error('Error handling schedule action:', error);
    return c.json({ error: 'Failed to handle schedule action' }, 500);
  }
});

// Admin: Get leave requests
app.get('/make-server-525eb3bc/admin/leave-requests', async (c) => {
  try {
    await verifyUser(c.req.raw);
    
    const allLeaveRequests = await kv.getByPrefix('leave:');
    const pendingRequests = allLeaveRequests.filter((request: any) => 
      request.status === 'pending'
    );
    
    return c.json({ requests: pendingRequests });
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    return c.json({ error: 'Failed to fetch leave requests' }, 500);
  }
});

// Admin: Handle leave action
app.post('/make-server-525eb3bc/admin/leave-action', async (c) => {
  try {
    await verifyUser(c.req.raw);
    const { leaveId, action, substituteId } = await c.req.json();
    
    const leaveRequest = await kv.get(leaveId);
    if (!leaveRequest) {
      return c.json({ error: 'Leave request not found' }, 404);
    }

    if (action === 'approve') {
      // Update faculty leave balance
      const facultyProfile = await kv.get(`user_profile:${leaveRequest.faculty_id}`);
      if (facultyProfile) {
        facultyProfile.leave_balance -= leaveRequest.days_requested;
        await kv.set(`user_profile:${leaveRequest.faculty_id}`, facultyProfile);
      }

      // Assign substitute if provided
      if (substituteId) {
        const substituteProfile = await kv.get(`user_profile:${substituteId}`);
        leaveRequest.substitute_assigned = true;
        leaveRequest.substitute_id = substituteId;
        leaveRequest.substitute_name = substituteProfile?.name || 'Unknown';
      }
    }

    leaveRequest.status = action === 'approve' ? 'approved' : 'denied';
    leaveRequest.updated_at = new Date().toISOString();
    
    await kv.set(leaveId, leaveRequest);
    
    return c.json({ message: `Leave request ${action}d successfully` });
  } catch (error) {
    console.error('Error handling leave action:', error);
    return c.json({ error: 'Failed to handle leave action' }, 500);
  }
});

// Admin: Get faculty
app.get('/make-server-525eb3bc/admin/faculty', async (c) => {
  try {
    await verifyUser(c.req.raw);
    
    const allProfiles = await kv.getByPrefix('user_profile:');
    const faculty = allProfiles.filter((profile: any) => profile.role === 'faculty');
    
    // Add statistics for each faculty member
    const facultyWithStats = await Promise.all(faculty.map(async (member: any) => {
      const enrollments = await kv.getByPrefix(`enrollment:`);
      const memberEnrollments = enrollments.filter((e: any) => e.faculty_id === member.id);
      
      const schedules = await kv.getByPrefix('schedule:');
      const activeSchedules = schedules.filter((s: any) => 
        s.faculty_id === member.id && s.status === 'approved'
      );

      return {
        ...member,
        enrolled_count: memberEnrollments.length,
        active_schedules: activeSchedules.length
      };
    }));
    
    return c.json({ faculty: facultyWithStats });
  } catch (error) {
    console.error('Error fetching admin faculty:', error);
    return c.json({ error: 'Failed to fetch faculty' }, 500);
  }
});

// Initialize demo data on startup
initializeDemoData();

export default app;

Deno.serve(app.fetch);