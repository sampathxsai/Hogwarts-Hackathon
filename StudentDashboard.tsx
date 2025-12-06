import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { UserPlus, Calendar, Clock, MapPin, User } from 'lucide-react';
import {
  getAvailableFaculty,
  enrollStudent,
  getStudentEnrollments,
  getAllApprovedSchedules
} from '../utils/mockData';

interface StudentDashboardProps {
  user: any;
}

export function StudentDashboard({ user }: StudentDashboardProps) {
  const [faculty, setFaculty] = useState([]);
  const [enrolledFaculty, setEnrolledFaculty] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchFaculty();
    fetchEnrolledFaculty();
    fetchSchedule();
  }, []);

  const fetchFaculty = async () => {
    try {
      const data = await getAvailableFaculty();
      setFaculty(data);
    } catch (error) {
      console.error('Error fetching faculty:', error);
    }
  };

  const fetchEnrolledFaculty = async () => {
    try {
      const data = await getStudentEnrollments(user.id);
      setEnrolledFaculty(data);
    } catch (error) {
      console.error('Error fetching enrolled faculty:', error);
    }
  };

  const fetchSchedule = async () => {
    try {
      const enrollments = await getStudentEnrollments(user.id);
      const allSchedules = await getAllApprovedSchedules();
      
      // Filter schedules based on student's enrollments
      const mySchedules = allSchedules.filter((schedule: any) =>
        enrollments.some((enrollment: any) => enrollment.faculty_id === schedule.faculty_id)
      );
      
      setSchedule(mySchedules);
    } catch (error) {
      console.error('Error fetching schedule:', error);
    }
  };

  const handleEnrollFaculty = async () => {
    if (!selectedFaculty) return;

    setLoading(true);
    setMessage('');

    try {
      const facultyMember = faculty.find((f: any) => f.id === selectedFaculty);
      
      const result = await enrollStudent(
        user.id,
        user.name,
        user.email,
        selectedFaculty,
        facultyMember?.name || 'Unknown',
        'Course' // This could be enhanced to include actual course names
      );

      if (result.success) {
        setMessage('Successfully enrolled with faculty!');
        setSelectedFaculty('');
        fetchEnrolledFaculty();
        fetchSchedule();
        fetchFaculty(); // Refresh faculty list to update enrollment counts
      } else {
        setMessage(result.error || 'Failed to enroll');
      }
    } catch (error) {
      setMessage('Error enrolling with faculty');
      console.error('Error enrolling:', error);
    }

    setLoading(false);
  };

  const getScheduleForDay = (day: string) => {
    return schedule.filter((item: any) => item.day === day);
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Faculty Enrollment */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <UserPlus className="h-5 w-5 mr-2 text-pink-500" />
              Enroll with Faculty
            </CardTitle>
            <CardDescription className="text-gray-400">
              Select a faculty member to enroll with their courses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <Alert className={message.includes('Successfully') ? 'bg-green-900 border-green-700' : 'bg-red-900 border-red-700'}>
                <AlertDescription className={message.includes('Successfully') ? 'text-green-200' : 'text-red-200'}>
                  {message}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <label className="text-sm text-gray-400">Select Faculty</label>
              <Select value={selectedFaculty} onValueChange={setSelectedFaculty}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Choose a faculty member" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {faculty.map((member: any) => (
                    <SelectItem key={member.id} value={member.id} className="text-white hover:bg-gray-700">
                      {member.name} ({member.enrolled_students}/{member.max_students} enrolled)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleEnrollFaculty}
              disabled={!selectedFaculty || loading}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white"
            >
              {loading ? 'Enrolling...' : 'Enroll'}
            </Button>
          </CardContent>
        </Card>

        {/* Enrolled Faculty */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <User className="h-5 w-5 mr-2 text-pink-500" />
              My Faculty
            </CardTitle>
            <CardDescription className="text-gray-400">
              Faculty members you're enrolled with
            </CardDescription>
          </CardHeader>
          <CardContent>
            {enrolledFaculty.length === 0 ? (
              <p className="text-gray-400">No faculty enrollments yet</p>
            ) : (
              <div className="space-y-3">
                {enrolledFaculty.map((enrollment: any) => (
                  <div key={enrollment.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                    <div>
                      <p className="text-white">{enrollment.faculty_name}</p>
                      <p className="text-sm text-gray-400">{enrollment.course}</p>
                    </div>
                    <Badge variant="secondary" className="bg-pink-600 text-white">
                      Enrolled
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Schedule */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-pink-500" />
            My Schedule
          </CardTitle>
          <CardDescription className="text-gray-400">
            Your weekly class timetable
          </CardDescription>
        </CardHeader>
        <CardContent>
          {schedule.length === 0 ? (
            <p className="text-gray-400">No classes scheduled yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {days.map((day) => (
                <div key={day} className="space-y-2">
                  <h3 className="text-white font-medium text-center py-2 bg-gray-800 rounded-lg">
                    {day}
                  </h3>
                  <div className="space-y-2">
                    {getScheduleForDay(day).map((class_item: any) => (
                      <div key={class_item.id} className="p-3 bg-gray-800 rounded-lg border-l-4 border-pink-500">
                        <p className="text-white text-sm font-medium">{class_item.course}</p>
                        <div className="flex items-center text-xs text-gray-400 mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {class_item.time}
                        </div>
                        <div className="flex items-center text-xs text-gray-400">
                          <MapPin className="h-3 w-3 mr-1" />
                          {class_item.room}
                        </div>
                      </div>
                    ))}
                    {getScheduleForDay(day).length === 0 && (
                      <div className="p-3 bg-gray-800 rounded-lg text-center">
                        <p className="text-gray-400 text-xs">No classes</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}