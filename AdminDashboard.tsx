import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, XCircle, Calendar, CalendarX, Users, Settings } from 'lucide-react';
import { 
  getAllApprovedSchedules,
  getAllLeaveRequests,
  getAvailableFaculty,
  updateScheduleStatus,
  updateLeaveStatus
} from '../utils/mockData';

interface AdminDashboardProps {
  user: any;
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [scheduleRequests, setScheduleRequests] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('schedules');
  const [substituteSelections, setSubstituteSelections] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchScheduleRequests();
    fetchLeaveRequests();
    fetchFaculty();
  }, []);

  const fetchScheduleRequests = async () => {
    try {
      const allSchedules = await getAllApprovedSchedules();
      // Get all schedules (approved and pending)
      const data = await import('../utils/mockData');
      const SCHEDULES_KEY = 'eduschedule_schedules';
      const schedulesData = localStorage.getItem(SCHEDULES_KEY);
      const schedules = schedulesData ? JSON.parse(schedulesData) : [];
      setScheduleRequests(schedules);
    } catch (error) {
      console.error('Error fetching schedule requests:', error);
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      const data = await getAllLeaveRequests();
      setLeaveRequests(data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    }
  };

  const fetchFaculty = async () => {
    try {
      const data = await getAvailableFaculty();
      setFaculty(data);
    } catch (error) {
      console.error('Error fetching faculty:', error);
    }
  };

  const handleScheduleAction = async (scheduleId: string, action: 'approved' | 'denied') => {
    setLoading(true);
    setMessage('');

    try {
      const result = await updateScheduleStatus(scheduleId, action);

      if (result.success) {
        setMessage(`Schedule ${action} successfully!`);
        fetchScheduleRequests();
      } else {
        setMessage(result.error || `Failed to ${action} schedule`);
      }
    } catch (error) {
      setMessage(`Error ${action} schedule`);
      console.error(`Error ${action} schedule:`, error);
    }

    setLoading(false);
  };

  const handleLeaveAction = async (leaveId: string, action: 'approved' | 'denied') => {
    setLoading(true);
    setMessage('');

    try {
      const substituteName = action === 'approved' ? substituteSelections[leaveId] : undefined;
      
      if (action === 'approved' && !substituteName) {
        setMessage('Please select a substitute teacher');
        setLoading(false);
        return;
      }

      const result = await updateLeaveStatus(leaveId, action, substituteName);

      if (result.success) {
        setMessage(`Leave request ${action} successfully!`);
        fetchLeaveRequests();
        // Clear substitute selection
        const newSelections = { ...substituteSelections };
        delete newSelections[leaveId];
        setSubstituteSelections(newSelections);
      } else {
        setMessage(result.error || `Failed to ${action} leave request`);
      }
    } catch (error) {
      setMessage(`Error ${action} leave request`);
      console.error(`Error ${action} leave request:`, error);
    }

    setLoading(false);
  };

  const LeaveRequestCard = ({ request }: { request: any }) => {
    const [selectedSubstitute, setSelectedSubstitute] = useState('');
    const [showSubstituteSelect, setShowSubstituteSelect] = useState(false);

    const handleApprove = () => {
      if (showSubstituteSelect && selectedSubstitute) {
        handleLeaveAction(request.id, 'approved', selectedSubstitute);
        setShowSubstituteSelect(false);
        setSelectedSubstitute('');
      } else if (!showSubstituteSelect) {
        setShowSubstituteSelect(true);
      }
    };

    return (
      <div className="p-4 bg-gray-800 rounded-lg border-l-4 border-yellow-500">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-white font-medium">{request.faculty_name}</h4>
            <p className="text-sm text-gray-400 capitalize">{request.type} Leave</p>
          </div>
          <Badge variant="secondary" className="bg-yellow-600 text-white">
            {request.status}
          </Badge>
        </div>
        
        <div className="text-sm text-gray-400 mb-3">
          <p>Duration: {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}</p>
          <p className="mt-1">Reason: {request.reason}</p>
          <p className="mt-1">Leave Balance Used: {request.days_requested} days</p>
        </div>

        {showSubstituteSelect && (
          <div className="mb-3">
            <label className="text-sm text-gray-400 block mb-2">Assign Substitute Teacher</label>
            <Select value={selectedSubstitute} onValueChange={setSelectedSubstitute}>
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Select substitute teacher" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                {faculty
                  .filter(f => f.id !== request.faculty_id)
                  .map((member: any) => (
                    <SelectItem key={member.id} value={member.id} className="text-white hover:bg-gray-600">
                      {member.name} - {member.department}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex space-x-2">
          <Button
            onClick={handleApprove}
            disabled={loading || (showSubstituteSelect && !selectedSubstitute)}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            {showSubstituteSelect ? 'Confirm Approval' : 'Approve'}
          </Button>
          <Button
            onClick={() => handleLeaveAction(request.id, 'denied')}
            disabled={loading}
            variant="destructive"
          >
            <XCircle className="h-4 w-4 mr-1" />
            Deny
          </Button>
          {showSubstituteSelect && (
            <Button
              onClick={() => {
                setShowSubstituteSelect(false);
                setSelectedSubstitute('');
              }}
              variant="ghost"
              className="text-gray-400 hover:text-white"
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-2 bg-gray-900 p-2 rounded-lg">
        <Button
          variant={activeTab === 'schedules' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('schedules')}
          className={activeTab === 'schedules' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Schedule Requests
        </Button>
        <Button
          variant={activeTab === 'leave' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('leave')}
          className={activeTab === 'leave' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <CalendarX className="h-4 w-4 mr-2" />
          Leave Requests
        </Button>
        <Button
          variant={activeTab === 'faculty' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('faculty')}
          className={activeTab === 'faculty' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <Users className="h-4 w-4 mr-2" />
          Faculty Management
        </Button>
      </div>

      {message && (
        <Alert className={message.includes('successfully') ? 'bg-green-900 border-green-700' : 'bg-red-900 border-red-700'}>
          <AlertDescription className={message.includes('successfully') ? 'text-green-200' : 'text-red-200'}>
            {message}
          </AlertDescription>
        </Alert>
      )}

      {/* Schedule Requests Tab */}
      {activeTab === 'schedules' && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-pink-500" />
              Pending Schedule Requests
            </CardTitle>
            <CardDescription className="text-gray-400">
              Review and approve faculty schedule requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {scheduleRequests.length === 0 ? (
              <p className="text-gray-400">No pending schedule requests</p>
            ) : (
              <div className="space-y-4">
                {scheduleRequests.map((request: any) => (
                  <div key={request.id} className="p-4 bg-gray-800 rounded-lg border-l-4 border-yellow-500">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-white font-medium">{request.course}</h4>
                        <p className="text-sm text-gray-400">by {request.faculty_name}</p>
                      </div>
                      <Badge variant="secondary" className="bg-yellow-600 text-white">
                        {request.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-400 mb-3">
                      <div>
                        <span className="text-gray-500">Day:</span>
                        <p className="text-white">{request.day}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Time:</span>
                        <p className="text-white">{request.time}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Room:</span>
                        <p className="text-white">{request.room}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Max Students:</span>
                        <p className="text-white">{request.max_students}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleScheduleAction(request.id, 'approved')}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleScheduleAction(request.id, 'denied')}
                        disabled={loading}
                        variant="destructive"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Deny
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Leave Requests Tab */}
      {activeTab === 'leave' && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <CalendarX className="h-5 w-5 mr-2 text-pink-500" />
              Pending Leave Requests
            </CardTitle>
            <CardDescription className="text-gray-400">
              Review faculty leave requests and assign substitutes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {leaveRequests.length === 0 ? (
              <p className="text-gray-400">No pending leave requests</p>
            ) : (
              <div className="space-y-4">
                {leaveRequests.map((request: any) => (
                  <LeaveRequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Faculty Management Tab */}
      {activeTab === 'faculty' && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Users className="h-5 w-5 mr-2 text-pink-500" />
              Faculty Management
            </CardTitle>
            <CardDescription className="text-gray-400">
              View and manage faculty members
            </CardDescription>
          </CardHeader>
          <CardContent>
            {faculty.length === 0 ? (
              <p className="text-gray-400">No faculty members found</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {faculty.map((member: any) => (
                  <div key={member.id} className="p-4 bg-gray-800 rounded-lg">
                    <h4 className="text-white font-medium">{member.name}</h4>
                    <p className="text-sm text-gray-400">{member.email}</p>
                    <p className="text-sm text-gray-400">{member.department}</p>
                    
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Students:</span>
                        <span className="text-white">{member.enrolled_count}/{member.max_students}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Leave Balance:</span>
                        <span className="text-white">{member.leave_balance}/12 days</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Active Schedules:</span>
                        <span className="text-white">{member.active_schedules}</span>
                      </div>
                    </div>

                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-pink-600 h-2 rounded-full" 
                        style={{ width: `${(member.enrolled_count / member.max_students) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}