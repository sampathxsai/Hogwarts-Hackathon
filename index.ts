import { serve } from "https://deno.land/std@0.208.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

// Simple in-memory store for demo purposes
const store = new Map();

// Initialize demo data
const initDemoData = () => {
  if (store.has('demo_initialized')) return;
  
  // Demo users
  const demoUsers = [
    { id: 'demo-student', role: 'student', name: 'John Student', email: 'student@edu.com', department: 'Computer Science' },
    { id: 'demo-faculty', role: 'faculty', name: 'Dr. Jane Faculty', email: 'faculty@edu.com', department: 'Computer Science', max_students: 30, leave_balance: 12 },
    { id: 'demo-admin', role: 'admin', name: 'Admin User', email: 'admin@edu.com', department: 'Administration' }
  ];

  demoUsers.forEach(user => {
    store.set(`user_role:${user.id}`, user.role);
    store.set(`user_profile:${user.id}`, user);
  });

  store.set('demo_initialized', true);
  console.log('Demo data initialized');
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace('/functions/v1/make-server', '');
    
    // Initialize demo data on first request
    initDemoData();

    console.log(`${req.method} ${path}`);

    // Health check
    if (path === '/health') {
      return new Response(
        JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    // User registration
    if (path === '/user/register' && req.method === 'POST') {
      try {
        const body = await req.json();
        const { userId, email, name, role } = body;
        
        if (!userId || !email || !name || !role) {
          return new Response(
            JSON.stringify({ error: 'Missing required fields' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          );
        }

        const userProfile = {
          id: userId,
          name,
          email,
          role,
          department: role === 'faculty' ? 'Computer Science' : role === 'admin' ? 'Administration' : 'General',
          max_students: role === 'faculty' ? 30 : null,
          leave_balance: role === 'faculty' ? 12 : null,
          created_at: new Date().toISOString()
        };

        store.set(`user_role:${userId}`, role);
        store.set(`user_profile:${userId}`, userProfile);
        
        return new Response(
          JSON.stringify({ message: 'User registered successfully' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        );
      } catch (error) {
        console.error('Registration error:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to process registration' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        );
      }
    }

    // Get user role
    if (path.match(/^\/user-role\/[^/]+$/) && req.method === 'GET') {
      const userId = path.split('/user-role/')[1];
      const role = store.get(`user_role:${userId}`) || 'pending';
      
      return new Response(
        JSON.stringify({ role }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    // Get faculty list
    if (path === '/faculty' && req.method === 'GET') {
      const faculty = [];
      for (const [key, value] of store.entries()) {
        if (key.startsWith('user_profile:') && value.role === 'faculty') {
          faculty.push({
            id: value.id,
            name: value.name,
            department: value.department,
            max_students: value.max_students,
            enrolled_count: 0
          });
        }
      }
      
      return new Response(
        JSON.stringify({ faculty }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    // Student enrollment
    if (path === '/student/enroll' && req.method === 'POST') {
      try {
        const { studentId, facultyId } = await req.json();
        
        const enrollmentId = `enrollment:${studentId}:${facultyId}`;
        
        if (store.has(enrollmentId)) {
          return new Response(
            JSON.stringify({ error: 'Already enrolled with this faculty' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          );
        }

        const facultyProfile = store.get(`user_profile:${facultyId}`);
        if (!facultyProfile) {
          return new Response(
            JSON.stringify({ error: 'Faculty not found' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 404 
            }
          );
        }

        const enrollment = {
          id: enrollmentId,
          student_id: studentId,
          faculty_id: facultyId,
          faculty_name: facultyProfile.name,
          department: facultyProfile.department,
          enrolled_at: new Date().toISOString()
        };

        store.set(enrollmentId, enrollment);
        
        return new Response(
          JSON.stringify({ message: 'Enrolled successfully' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        );
      } catch (error) {
        console.error('Enrollment error:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to process enrollment' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        );
      }
    }

    // Get student enrollments
    if (path.match(/^\/student\/enrollments\/[^/]+$/) && req.method === 'GET') {
      const studentId = path.split('/student/enrollments/')[1];
      const enrollments = [];
      
      for (const [key, value] of store.entries()) {
        if (key.startsWith(`enrollment:${studentId}:`)) {
          enrollments.push(value);
        }
      }
      
      return new Response(
        JSON.stringify({ enrollments }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    // Faculty schedule creation
    if (path === '/faculty/schedule' && req.method === 'POST') {
      try {
        const { course, day, time, room, max_students, faculty_id } = await req.json();
        
        // Check for conflicts
        let hasConflict = false;
        for (const [key, value] of store.entries()) {
          if (key.startsWith('schedule:') && 
              value.day === day && 
              value.time === time && 
              value.room === room && 
              value.status === 'approved') {
            hasConflict = true;
            break;
          }
        }
        
        if (hasConflict) {
          return new Response(
            JSON.stringify({ error: 'Time slot and room already occupied' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          );
        }

        const facultyProfile = store.get(`user_profile:${faculty_id}`);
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

        store.set(scheduleId, schedule);
        
        return new Response(
          JSON.stringify({ message: 'Schedule request submitted successfully' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        );
      } catch (error) {
        console.error('Schedule creation error:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to create schedule' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        );
      }
    }

    // Admin endpoints
    if (path === '/admin/schedule-requests' && req.method === 'GET') {
      const requests = [];
      for (const [key, value] of store.entries()) {
        if (key.startsWith('schedule:') && value.status === 'pending') {
          requests.push(value);
        }
      }
      
      return new Response(
        JSON.stringify({ requests }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    if (path === '/admin/schedule-action' && req.method === 'POST') {
      try {
        const { scheduleId, action } = await req.json();
        const schedule = store.get(scheduleId);
        
        if (!schedule) {
          return new Response(
            JSON.stringify({ error: 'Schedule not found' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 404 
            }
          );
        }

        schedule.status = action === 'approve' ? 'approved' : 'denied';
        schedule.updated_at = new Date().toISOString();
        store.set(scheduleId, schedule);
        
        return new Response(
          JSON.stringify({ message: `Schedule ${action}d successfully` }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        );
      } catch (error) {
        console.error('Schedule action error:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to process schedule action' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        );
      }
    }

    // Default 404 response
    return new Response(
      JSON.stringify({ error: 'Not found', path }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404 
      }
    );

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});