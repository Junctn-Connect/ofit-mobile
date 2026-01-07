import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Watch, Activity, Settings } from "lucide-react";
import type { OnboardingData } from "@/app/onboarding/page";

interface OnboardingDevicesProps {
  data: OnboardingData;
  onUpdate: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function OnboardingDevices({ data, onUpdate, onNext, onPrev }: OnboardingDevicesProps) {
  const handleDeviceToggle = (device: string) => {
    const current = data.wearableDevices || [];
    const updated = current.includes(device)
      ? current.filter(d => d !== device)
      : [...current, device];
    onUpdate({ wearableDevices: updated });
  };

  const handleNotificationToggle = (type: keyof OnboardingData['notificationPreferences']) => {
    onUpdate({
      notificationPreferences: {
        ...data.notificationPreferences,
        [type]: !data.notificationPreferences[type]
      }
    });
  };

  const handlePermissionToggle = (permission: string) => {
    if (permission === 'camera') {
      onUpdate({ cameraPermission: !data.cameraPermission });
    } else if (permission === 'location') {
      onUpdate({ locationPermission: !data.locationPermission });
    } else if (permission === 'calendar') {
      onUpdate({ calendarPermission: !data.calendarPermission });
    }
  };

  const devices = [
    { id: "apple-health", name: "Apple Health", icon: Smartphone },
    { id: "fitbit", name: "Fitbit", icon: Watch },
    { id: "garmin", name: "Garmin", icon: Watch },
    { id: "whoop", name: "Whoop", icon: Activity },
    { id: "oura", name: "Oura Ring", icon: Watch },
    { id: "strava", name: "Strava", icon: Activity }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-primary-blue/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Device Integration</CardTitle>
          <p className="text-muted-foreground">
            Connect your devices and set up notifications for the best experience
          </p>
        </CardHeader>
      </Card>

      {/* Wearable Devices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Watch className="w-5 h-5" />
            Connect Your Devices
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            We'll automatically sync your health and fitness data
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {devices.map((device) => {
              const Icon = device.icon;
              const isConnected = data.wearableDevices?.includes(device.id);
              return (
                <div
                  key={device.id}
                  onClick={() => handleDeviceToggle(device.id)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    isConnected
                      ? 'border-green-500 bg-green-50'
                      : 'border-border hover:border-primary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-6 h-6 ${isConnected ? 'text-green-600' : 'text-muted-foreground'}`} />
                    <div>
                      <div className={`font-medium text-sm ${isConnected ? 'text-green-800' : ''}`}>
                        {device.name}
                      </div>
                      {isConnected && (
                        <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                          Connected
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            You can connect or disconnect devices anytime in Settings
          </p>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Workout Reminders</div>
                <div className="text-sm text-muted-foreground">Get notified about scheduled workouts</div>
              </div>
              <Checkbox
                checked={data.notificationPreferences.workoutReminders}
                onCheckedChange={() => handleNotificationToggle('workoutReminders')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Meal Reminders</div>
                <div className="text-sm text-muted-foreground">Notifications for meal times and logging</div>
              </div>
              <Checkbox
                checked={data.notificationPreferences.mealReminders}
                onCheckedChange={() => handleNotificationToggle('mealReminders')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Progress Updates</div>
                <div className="text-sm text-muted-foreground">Weekly progress summaries and achievements</div>
              </div>
              <Checkbox
                checked={data.notificationPreferences.progressUpdates}
                onCheckedChange={() => handleNotificationToggle('progressUpdates')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Community Activity</div>
                <div className="text-sm text-muted-foreground">Posts from people you follow</div>
              </div>
              <Checkbox
                checked={data.notificationPreferences.communityActivity}
                onCheckedChange={() => handleNotificationToggle('communityActivity')}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* App Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>App Permissions</CardTitle>
          <p className="text-sm text-muted-foreground">
            These permissions enhance your experience but are optional
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Camera Access</div>
                <div className="text-sm text-muted-foreground">For food photo logging and workout form analysis</div>
              </div>
              <Checkbox
                checked={data.cameraPermission}
                onCheckedChange={() => handlePermissionToggle('camera')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Location Services</div>
                <div className="text-sm text-muted-foreground">For contextual recommendations and gym finding</div>
              </div>
              <Checkbox
                checked={data.locationPermission}
                onCheckedChange={() => handlePermissionToggle('location')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Calendar Integration</div>
                <div className="text-sm text-muted-foreground">Add workouts to your personal calendar</div>
              </div>
              <Checkbox
                checked={data.calendarPermission}
                onCheckedChange={() => handlePermissionToggle('calendar')}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Back
        </Button>
        <Button
          onClick={onNext}
          className="bg-gradient-to-r from-primary to-primary-blue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
