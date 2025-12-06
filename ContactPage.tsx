import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { MessageCircle, Send, Bot, Phone, Mail, MapPin, Clock, HelpCircle } from 'lucide-react';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: '',
    subject: '',
    message: ''
  });
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      type: 'bot',
      message: 'Hello! I\'m your EduSchedule assistant. How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [activeTab, setActiveTab] = useState('chatbot');

  const quickQuestions = [
    'How do I enroll with a faculty member?',
    'How can I view my schedule?',
    'How do I request leave as faculty?',
    'How does the approval process work?',
    'What are the enrollment limits?'
  ];

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitMessage('');

    // Simulate form submission
    setTimeout(() => {
      setSubmitMessage('Your inquiry has been submitted successfully! We\'ll get back to you within 24 hours.');
      setFormData({
        name: '',
        email: '',
        category: '',
        subject: '',
        message: ''
      });
      setLoading(false);
    }, 1000);
  };

  const handleChatSubmit = (message?: string) => {
    const messageToSend = message || chatInput;
    if (!messageToSend.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: messageToSend,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse = generateBotResponse(messageToSend);
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: botResponse,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const generateBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('enroll') || message.includes('faculty')) {
      return 'To enroll with a faculty member: 1) Go to your Student Dashboard, 2) Select "Enroll with Faculty" section, 3) Choose a faculty member from the dropdown (check enrollment limits), 4) Click "Enroll". You\'ll then be able to see their approved schedules.';
    }
    
    if (message.includes('schedule') || message.includes('timetable')) {
      return 'Your schedule appears in the "My Schedule" section of your dashboard. It shows all classes you\'re enrolled in, organized by day of the week, including course names, times, rooms, and faculty names.';
    }
    
    if (message.includes('leave') || message.includes('request')) {
      return 'Faculty can request leave by: 1) Going to Faculty Dashboard, 2) Clicking the "Leave" tab, 3) Filling out the leave request form with dates and reason, 4) Submitting for admin approval. Note: Faculty have a maximum of 12 leave days per year.';
    }
    
    if (message.includes('approval') || message.includes('admin')) {
      return 'The approval process works as follows: Faculty submit schedule/leave requests → Admin reviews them in the Admin Dashboard → Admin can approve or deny requests → For leave requests, admin can assign substitute teachers → Approved items become active in the system.';
    }
    
    if (message.includes('limit') || message.includes('maximum')) {
      return 'Enrollment limits: Each faculty member can set their maximum student enrollment (default 30). Faculty are limited to 12 leave days per year. Students can enroll with multiple faculty members, but faculty enrollment is on a first-come, first-served basis.';
    }
    
    return 'I understand you need help! For specific technical issues, please use the inquiry form to contact our support team directly. For general questions about schedules, enrollment, or leave requests, feel free to ask me more specific questions.';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl text-white">Contact & Support</h1>
        <p className="text-gray-400 text-lg">
          Get help with EduSchedule or reach out to our support team
        </p>
      </div>

      {/* Contact Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gray-900 border-gray-800 border-l-4 border-l-pink-500">
          <CardContent className="p-4 text-center">
            <Phone className="h-8 w-8 text-pink-500 mx-auto mb-2" />
            <h3 className="text-white font-medium">Phone</h3>
            <p className="text-gray-400 text-sm">+1 (555) 123-4567</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800 border-l-4 border-l-pink-500">
          <CardContent className="p-4 text-center">
            <Mail className="h-8 w-8 text-pink-500 mx-auto mb-2" />
            <h3 className="text-white font-medium">Email</h3>
            <p className="text-gray-400 text-sm">support@eduschedule.edu</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800 border-l-4 border-l-pink-500">
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 text-pink-500 mx-auto mb-2" />
            <h3 className="text-white font-medium">Hours</h3>
            <p className="text-gray-400 text-sm">Mon-Fri 8AM-6PM</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800 border-l-4 border-l-pink-500">
          <CardContent className="p-4 text-center">
            <MapPin className="h-8 w-8 text-pink-500 mx-auto mb-2" />
            <h3 className="text-white font-medium">Location</h3>
            <p className="text-gray-400 text-sm">Education Building</p>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 bg-gray-900 p-2 rounded-lg">
        <Button
          variant={activeTab === 'chatbot' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('chatbot')}
          className={activeTab === 'chatbot' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <Bot className="h-4 w-4 mr-2" />
          AI Assistant
        </Button>
        <Button
          variant={activeTab === 'form' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('form')}
          className={activeTab === 'form' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          Contact Form
        </Button>
      </div>

      {/* Chatbot Tab */}
      {activeTab === 'chatbot' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="bg-gray-900 border-gray-800 border-t-4 border-t-pink-500">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Bot className="h-5 w-5 mr-2 text-pink-500" />
                  EduSchedule Assistant
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Get instant answers to your questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Chat Messages */}
                <div className="h-96 overflow-y-auto mb-4 space-y-3 bg-gray-800 rounded-lg p-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.type === 'user'
                            ? 'bg-pink-600 text-white'
                            : 'bg-gray-700 text-gray-100'
                        }`}
                      >
                        <p className="text-sm">{msg.message}</p>
                        <p className="text-xs mt-1 opacity-70">
                          {msg.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <div className="flex space-x-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your question here..."
                    onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                  <Button
                    onClick={() => handleChatSubmit()}
                    className="bg-pink-600 hover:bg-pink-700 text-white"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Questions */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <HelpCircle className="h-5 w-5 mr-2 text-pink-500" />
                Quick Questions
              </CardTitle>
              <CardDescription className="text-gray-400">
                Click on a common question
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    onClick={() => handleChatSubmit(question)}
                    className="w-full text-left justify-start text-gray-300 hover:text-white hover:bg-gray-800 text-sm h-auto py-3 px-3"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contact Form Tab */}
      {activeTab === 'form' && (
        <Card className="bg-gray-900 border-gray-800 border-t-4 border-t-pink-500">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <MessageCircle className="h-5 w-5 mr-2 text-pink-500" />
              Contact Support Team
            </CardTitle>
            <CardDescription className="text-gray-400">
              Submit a detailed inquiry and we'll get back to you within 24 hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitMessage && (
              <Alert className="mb-6 bg-green-900 border-green-700">
                <AlertDescription className="text-green-200">
                  {submitMessage}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Name *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Your full name"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Email *</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="your.email@edu.com"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-400">Category *</label>
                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Select inquiry category" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="technical" className="text-white hover:bg-gray-700">Technical Issue</SelectItem>
                    <SelectItem value="enrollment" className="text-white hover:bg-gray-700">Enrollment Problem</SelectItem>
                    <SelectItem value="schedule" className="text-white hover:bg-gray-700">Schedule Issue</SelectItem>
                    <SelectItem value="leave" className="text-white hover:bg-gray-700">Leave Request Problem</SelectItem>
                    <SelectItem value="account" className="text-white hover:bg-gray-700">Account Access</SelectItem>
                    <SelectItem value="other" className="text-white hover:bg-gray-700">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-400">Subject *</label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  placeholder="Brief description of your issue"
                  required
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-gray-400">Message *</label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  placeholder="Please provide detailed information about your inquiry..."
                  required
                  rows={6}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white"
              >
                {loading ? 'Submitting...' : 'Submit Inquiry'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}