import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Textarea } from './ui/textarea';
import { Calendar, Plus, Users, CalendarX, Clock, MapPin, BookOpen } from 'lucide-react';
import { 
  createSchedule, 
  getSchedulesByFaculty, 
  getFacultyStudents,
  createLeaveRequest,
  getLeaveRequestsByFaculty,
  getLeaveBalance
} from '../utils/mockData';

interface FacultyDashboardProps {
  user: any;
}

export function FacultyDashboard({ user }: FacultyDashboardProps) {
  const [schedules, setSchedules] = useState([]);
  const [students, setStudents] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(12);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('schedule');

  // Schedule form state
  const [courseForm, setCourseForm] = useState({
    course: '',
    day: '',
    time: '',
    room: '',
    max_students: 30
  });

  // Leave form state
  const [leaveForm, setLeaveForm] = useState({
    start_date: '',
    end_date: '',
    reason: '',
    type: 'sick'
  });

  useEffect(() => {
    fetchSchedules();
    fetchStudents();
    fetchLeaveRequests();
    fetchLeaveBalance();
  }, []);

  const fetchSchedules = async () => {
    try {
      const data = await getSchedulesByFaculty(user.id);
      setSchedules(data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await getFacultyStudents(user.id);
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      const data = await getLeaveRequestsByFaculty(user.id);
      setLeaveRequests(data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    }
  };

  const fetchLeaveBalance = async () => {
    try {
      const balance = await getLeaveBalance(user.id);
      setLeaveBalance(balance);
    } catch (error) {
      console.error('Error fetching leave balance:', error);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await createSchedule({
        ...courseForm,
        faculty_id: user.id
      });

      if (result.success) {
        setMessage('Schedule created successfully! Awaiting admin approval.');
        setCourseForm({
          course: '',
          day: '',
          time: '',
          room: '',
          max_students: 30
        });
        fetchSchedules();
      } else {
        setMessage(result.error || 'Failed to create schedule');
      }
    } catch (error) {
      setMessage('Error creating schedule');
      console.error('Error creating schedule:', error);
    }

    setLoading(false);
  };

  const handleLeaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const result = await createLeaveRequest({
        ...leaveForm,
        faculty_id: user.id
      });

      if (result.success) {
        setMessage('Leave request submitted successfully!');
        setLeaveForm({
          start_date: '',
          end_date: '',
          reason: '',
          type: 'sick'
        });
        fetchLeaveRequests();
        fetchLeaveBalance();
      } else {
        setMessage(result.error || 'Failed to submit leave request');
      }
    } catch (error) {
      setMessage('Error submitting leave request');
      console.error('Error submitting leave request:', error);
    }

    setLoading(false);
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-2 bg-gray-900 p-2 rounded-lg">
        <Button
          variant={activeTab === 'schedule' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('schedule')}
          className={activeTab === 'schedule' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Schedule
        </Button>
        <Button
          variant={activeTab === 'students' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('students')}
          className={activeTab === 'students' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <Users className="h-4 w-4 mr-2" />
          Students
        </Button>
        <Button
          variant={activeTab === 'leave' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('leave')}
          className={activeTab === 'leave' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <CalendarX className="h-4 w-4 mr-2" />
          Leave
        </Button>
      </div>

      {message && (
        <Alert className={message.includes('successfully') ? 'bg-green-900 border-green-700' : 'bg-red-900 border-red-700'}>
          <AlertDescription className={message.includes('successfully') ? 'text-green-200' : 'text-red-200'}>
            {message}
          </AlertDescription>
        </Alert>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Plus className="h-5 w-5 mr-2 text-pink-500" />
                Create New Schedule
              </CardTitle>
              <CardDescription className="text-gray-400">
                Add a new class to your schedule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateSchedule} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Course Name</label>
                  <Input
                    value={courseForm.course}
                    onChange={(e) => setCourseForm({...courseForm, course: e.target.value})}
                    placeholder="e.g., Computer Science 101"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Day</label>
                    <Select value={courseForm.day} onValueChange={(value) => setCourseForm({...courseForm, day: value})}>
                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                        <SelectValue placeholder="Select day" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {days.map((day) => (
                          <SelectItem key={day} value={day} className="text-white hover:bg-gray-700">
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Time</label>
                    <Input
                      value={courseForm.time}
                      onChange={(e) => setCourseForm({...courseForm, time: e.target.value})}
                      placeholder="e.g., 10:00-11:30"
                      required
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Room</label>
                    <Input
                      value={courseForm.room}
                      onChange={(e) => setCourseForm({...courseForm, room: e.target.value})}
                      placeholder="e.g., Room 101"
                      required
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Max Students</label>
                    <Input
                      type="number"
                      value={courseForm.max_students}
                      onChange={(e) => setCourseForm({...courseForm, max_students: parseInt(e.target.value)})}
                      min="1"
                      max="100"
                      required
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <Button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                >
                  {loading ? 'Creating...' : 'Create Schedule'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-pink-500" />
                My Schedules
              </CardTitle>
              <CardDescription className="text-gray-400">
                Your submitted schedule requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {schedules.length === 0 ? (
                <p className="text-gray-400">No schedules created yet</p>
              ) : (
                <div className="space-y-3">
                  {schedules.map((schedule: any) => (
                    <div key={schedule.id} className="p-3 bg-gray-800 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-medium">{schedule.course}</h4>
                        <Badge 
                          variant="secondary" 
                          className={
                            schedule.status === 'approved' ? 'bg-green-600 text-white' :
                            schedule.status === 'denied' ? 'bg-red-600 text-white' :
                            'bg-yellow-600 text-white'
                          }
                        >
                          {schedule.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-400">
                        <div className="flex items-center mb-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          {schedule.day}
                        </div>
                        <div className="flex items-center mb-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {schedule.time}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {schedule.room}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Users className="h-5 w-5 mr-2 text-pink-500" />
              Enrolled Students
            </CardTitle>
            <CardDescription className="text-gray-400">
              Students enrolled in your courses
            </CardDescription>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <p className="text-gray-400">No students enrolled yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((student: any) => (
                  <div key={student.id} className="p-4 bg-gray-800 rounded-lg">
                    <h4 className="text-white font-medium">{student.student_name}</h4>
                    <p className="text-sm text-gray-400">{student.student_email}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Enrolled: {new Date(student.enrolled_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Leave Tab */}
      {activeTab === 'leave' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <CalendarX className="h-5 w-5 mr-2 text-pink-500" />
                Request Leave
              </CardTitle>
              <CardDescription className="text-gray-400">
                Submit a leave request. Balance: {leaveBalance} days remaining
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLeaveRequest} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Leave Type</label>
                  <Select value={leaveForm.type} onValueChange={(value) => setLeaveForm({...leaveForm, type: value})}>
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="sick" className="text-white hover:bg-gray-700">Sick Leave</SelectItem>
                      <SelectItem value="personal" className="text-white hover:bg-gray-700">Personal Leave</SelectItem>
                      <SelectItem value="emergency" className="text-white hover:bg-gray-700">Emergency Leave</SelectItem>
                      <SelectItem value="vacation" className="text-white hover:bg-gray-700">Vacation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Start Date</label>
                    <Input
                      type="date"
                      value={leaveForm.start_date}
                      onChange={(e) => setLeaveForm({...leaveForm, start_date: e.target.value})}
                      required
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">End Date</label>
                    <Input
                      type="date"
                      value={leaveForm.end_date}
                      onChange={(e) => setLeaveForm({...leaveForm, end_date: e.target.value})}
                      required
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Reason</label>
                  <Textarea
                    value={leaveForm.reason}
                    onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                    placeholder="Please provide a reason for your leave request"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>

                <Button 
                  type="submit"
                  disabled={loading || leaveBalance <= 0}
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                >
                  {loading ? 'Submitting...' : 'Submit Leave Request'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Leave History</CardTitle>
              <CardDescription className="text-gray-400">
                Your leave request history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {leaveRequests.length === 0 ? (
                <p className="text-gray-400">No leave requests yet</p>
              ) : (
                <div className="space-y-3">
                  {leaveRequests.map((request: any) => (
                    <div key={request.id} className="p-3 bg-gray-800 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white capitalize">{request.type} Leave</span>
                        <Badge 
                          variant="secondary" 
                          className={
                            request.status === 'approved' ? 'bg-green-600 text-white' :
                            request.status === 'denied' ? 'bg-red-600 text-white' :
                            'bg-yellow-600 text-white'
                          }
                        >
                          {request.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400">
                        {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{request.reason}</p>
                      {request.substitute_assigned && (
                        <p className="text-xs text-pink-400 mt-1">
                          Substitute: {request.substitute_name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}