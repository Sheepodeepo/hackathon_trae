'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Calendar, Clock, CheckCircle, AlertCircle, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { reminderAPI, petAPI } from '@/lib/api';
import { formatErrorMessage } from '@/lib/utils';

interface Pet {
  id: string;
  name: string;
  species?: string;
  breed?: string;
}

interface Reminder {
  id: string;
  pet_id: string;
  pet_name?: string;
  title: string;
  description?: string;
  reminder_type: string;
  due_date: string;
  frequency?: string;
  is_completed: boolean;
  notes?: string;
  created_at: string;
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [remindersData, petsData] = await Promise.all([
        reminderAPI.getReminders(),
        petAPI.getPets()
      ]);
      
      // Add pet names to reminders
      const remindersWithPetNames = remindersData.map((reminder: Reminder) => {
        const pet = petsData.find((p: Pet) => p.id === reminder.pet_id);
        return {
          ...reminder,
          pet_name: pet?.name || 'Unknown Pet'
        };
      });
      
      setReminders(remindersWithPetNames);
      setPets(petsData);
    } catch (error: any) {
      toast.error(formatErrorMessage(error) || 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReminder = async (reminderId: string) => {
    try {
      await reminderAPI.completeReminder(reminderId);
      toast.success('Reminder marked as completed!');
      fetchData(); // Refresh the list
    } catch (error: any) {
      toast.error(formatErrorMessage(error) || 'Failed to complete reminder');
    }
  };

  const handleDeleteReminder = async (reminderId: string) => {
    if (!confirm('Are you sure you want to delete this reminder?')) {
      return;
    }
    
    try {
      await reminderAPI.deleteReminder(reminderId);
      toast.success('Reminder deleted successfully!');
      fetchData(); // Refresh the list
    } catch (error: any) {
      toast.error(formatErrorMessage(error) || 'Failed to delete reminder');
    }
  };

  const getFilteredReminders = () => {
    switch (filter) {
      case 'pending':
        return reminders.filter(r => !r.is_completed);
      case 'completed':
        return reminders.filter(r => r.is_completed);
      default:
        return reminders;
    }
  };

  const getReminderTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'vaccination':
        return 'bg-blue-100 text-blue-800';
      case 'medication':
        return 'bg-green-100 text-green-800';
      case 'grooming':
        return 'bg-purple-100 text-purple-800';
      case 'checkup':
        return 'bg-orange-100 text-orange-800';
      case 'feeding':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && !reminders.find(r => r.due_date === dueDate)?.is_completed;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading reminders...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const filteredReminders = getFilteredReminders();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Care Reminders</h1>
            <p className="text-gray-600">Manage your pets' care schedules and reminders</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600">
            <Plus className="h-4 w-4 mr-2" />
            Add Reminder
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          {(['all', 'pending', 'completed'] as const).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === filterType
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              <span className="ml-2 text-xs bg-gray-200 px-2 py-1 rounded-full">
                {filterType === 'all' ? reminders.length :
                 filterType === 'pending' ? reminders.filter(r => !r.is_completed).length :
                 reminders.filter(r => r.is_completed).length}
              </span>
            </button>
          ))}
        </div>

        {/* Reminders List */}
        {filteredReminders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reminders found</h3>
              <p className="text-gray-600 text-center mb-4">
                {filter === 'all' 
                  ? "You don't have any reminders yet. Create your first reminder to get started!"
                  : `No ${filter} reminders found.`}
              </p>
              <Button className="bg-orange-500 hover:bg-orange-600">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Reminder
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredReminders.map((reminder) => (
              <Card key={reminder.id} className={`${reminder.is_completed ? 'opacity-75' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{reminder.title}</CardTitle>
                        <Badge className={getReminderTypeColor(reminder.reminder_type)}>
                          {reminder.reminder_type}
                        </Badge>
                        {reminder.is_completed && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Completed
                          </Badge>
                        )}
                        {isOverdue(reminder.due_date) && (
                          <Badge variant="destructive">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Overdue
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="flex items-center gap-4">
                        <span>Pet: {reminder.pet_name}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due: {new Date(reminder.due_date).toLocaleDateString()}
                        </span>
                        {reminder.frequency && (
                          <span>Frequency: {reminder.frequency}</span>
                        )}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      {!reminder.is_completed && (
                        <Button
                          size="sm"
                          onClick={() => handleCompleteReminder(reminder.id)}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteReminder(reminder.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {reminder.description && (
                  <CardContent className="pt-0">
                    <p className="text-gray-600">{reminder.description}</p>
                    {reminder.notes && (
                      <div className="mt-2 p-2 bg-gray-50 rounded">
                        <p className="text-sm text-gray-700">
                          <strong>Notes:</strong> {reminder.notes}
                        </p>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}