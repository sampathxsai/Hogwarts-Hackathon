import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { GraduationCap, AlertCircle, CheckCircle } from 'lucide-react';
import { checkSupabaseConnection } from '../utils/supabase/client';

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  onSignup: (email: string, password: string, role: string, name: string) => Promise<{ success: boolean; error?: string }>;
}

export function LoginForm({ onLogin, onSignup }: LoginFormProps) {
  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Signup state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await onLogin(email, password);
    
    if (!result.success) {
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupLoading(true);
    setSignupError('');
    setSignupSuccess('');

    // Client-side validation
    if (!name.trim()) {
      setSignupError('Please enter your full name');
      setSignupLoading(false);
      return;
    }

    if (!signupEmail.trim()) {
      setSignupError('Please enter an email address');
      setSignupLoading(false);
      return;
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signupEmail.trim())) {
      setSignupError('Please enter a valid email address');
      setSignupLoading(false);
      return;
    }

    if (!signupPassword) {
      setSignupError('Please enter a password');
      setSignupLoading(false);
      return;
    }

    if (signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters long');
      setSignupLoading(false);
      return;
    }

    if (signupPassword !== confirmPassword) {
      setSignupError('Passwords do not match');
      setSignupLoading(false);
      return;
    }

    if (!role) {
      setSignupError('Please select a role');
      setSignupLoading(false);
      return;
    }

    const result = await onSignup(signupEmail.trim(), signupPassword, role, name.trim());
    
    if (result.success) {
      setSignupSuccess('Account created successfully! Redirecting to dashboard...');
      // Clear form
      setSignupEmail('');
      setSignupPassword('');
      setConfirmPassword('');
      setName('');
      setRole('');
    } else {
      setSignupError(result.error || 'Signup failed');
    }
    
    setSignupLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-900 border-gray-800">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <GraduationCap className="h-12 w-12 text-pink-500" />
          </div>
          <CardTitle className="text-2xl text-white">EduSchedule</CardTitle>
          <CardDescription className="text-gray-400">
            Manage your academic schedule
          </CardDescription>
          <div className="mt-4 flex items-center justify-center gap-2 text-green-400 text-sm">
            <CheckCircle className="h-4 w-4" />
            <span>Demo Mode Active</span>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
              <TabsTrigger value="login" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">
                Sign In
              </TabsTrigger>
              <TabsTrigger value="signup" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">
                Sign Up
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <Alert className="bg-red-900 border-red-700">
                    <AlertCircle className="h-4 w-4 text-red-200" />
                    <AlertDescription className="text-red-200">{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Email</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
              
              <div className="mt-6 text-center text-sm text-gray-400">
                <p>Demo Accounts:</p>
                <p>Student: student@edu.com / password</p>
                <p>Faculty: faculty@edu.com / password</p>
                <p>Admin: admin@edu.com / password</p>
              </div>
            </TabsContent>
            
            <TabsContent value="signup" className="space-y-4">
              <form onSubmit={handleSignup} className="space-y-4">
                {signupError && (
                  <Alert className="bg-red-900 border-red-700">
                    <AlertCircle className="h-4 w-4 text-red-200" />
                    <AlertDescription className="text-red-200">{signupError}</AlertDescription>
                  </Alert>
                )}
                
                {signupSuccess && (
                  <Alert className="bg-green-900 border-green-700">
                    <CheckCircle className="h-4 w-4 text-green-200" />
                    <AlertDescription className="text-green-200">{signupSuccess}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Full Name</label>
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Email</label>
                  <Input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="Enter your email (e.g., user@example.com)"
                    required
                    autoComplete="email"
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Role</label>
                  <Select value={role} onValueChange={setRole} required>
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white focus:border-pink-500">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="student" className="text-white hover:bg-gray-700">Student</SelectItem>
                      <SelectItem value="faculty" className="text-white hover:bg-gray-700">Faculty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Password</label>
                  <Input
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Confirm Password</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-pink-500"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                  disabled={signupLoading || !signupEmail.trim() || !signupPassword || !name.trim() || !role}
                >
                  {signupLoading ? 'Creating Account...' : 'Sign Up'}
                </Button>
              </form>
              
              <div className="mt-4 text-center text-sm text-gray-400 space-y-1">
                <p>New accounts are created instantly in demo mode.</p>
                <p className="text-xs">Email format: user@domain.com</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}