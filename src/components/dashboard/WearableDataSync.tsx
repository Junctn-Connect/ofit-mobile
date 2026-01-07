'use client';

import { Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export function WearableDataSync() {
  const { toast } = useToast();

  return (
    <Card className="p-6 bg-background border border-border/40 rounded-xl shadow-sm">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Activity className="w-5 h-5" />
        Device Sync & Health Data
      </h2>
      <div className="space-y-4">
        {/* Connected Devices */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-lg"></span>
                </div>
                <div>
                  <div className="font-medium text-green-800">Apple Health</div>
                  <div className="text-sm text-green-700">Connected • Last sync: 5 min ago</div>
                </div>
              </div>
              <Badge className="bg-green-100 text-green-800">Active</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-green-700">Steps Today</div>
                <div className="font-semibold text-green-800">12,847</div>
              </div>
              <div>
                <div className="text-green-700">Active Calories</div>
                <div className="font-semibold text-green-800">387</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">F</span>
                </div>
                <div>
                  <div className="font-medium text-blue-800">Fitbit</div>
                  <div className="text-sm text-blue-700">Connected • Last sync: 2 hours ago</div>
                </div>
              </div>
              <Badge className="bg-blue-100 text-blue-800">Active</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-blue-700">Sleep Score</div>
                <div className="font-semibold text-blue-800">85/100</div>
              </div>
              <div>
                <div className="text-blue-700">Resting HR</div>
                <div className="font-semibold text-blue-800">58 bpm</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Available Devices to Connect */}
        <div className="space-y-3">
          <h3 className="font-semibold text-muted-foreground">Available Devices</h3>
          <div className="grid md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
              onClick={() => {
                toast({
                  title: "Connecting to Whoop",
                  description: "Whoop integration requires additional setup. Contact support for premium device connections.",
                });
              }}
            >
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-bold text-sm">W</span>
              </div>
              <span className="text-sm">Whoop</span>
              <span className="text-xs text-muted-foreground">Recovery tracking</span>
            </Button>

            <Button
              variant="outline"
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
              onClick={() => {
                toast({
                  title: "Connecting to Garmin",
                  description: "Garmin integration requires additional setup. Contact support for premium device connections.",
                });
              }}
            >
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold text-sm">G</span>
              </div>
              <span className="text-sm">Garmin</span>
              <span className="text-xs text-muted-foreground">Advanced metrics</span>
            </Button>

            <Button
              variant="outline"
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
              onClick={() => {
                toast({
                  title: "Connecting to Oura Ring",
                  description: "Oura Ring integration requires additional setup. Contact support for premium device connections.",
                });
              }}
            >
              <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                <span className="text-pink-600 font-bold text-sm">O</span>
              </div>
              <span className="text-sm">Oura Ring</span>
              <span className="text-xs text-muted-foreground">Sleep & recovery</span>
            </Button>
          </div>
        </div>

        {/* Data Permissions */}
        <Card className="p-4 bg-background border border-border/40 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Data Permissions</h4>
              <p className="text-sm text-muted-foreground">Control what health data OFit can access</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-amber-300 text-amber-700 hover:bg-amber-100"
              onClick={() => {
                toast({
                  title: "Data Permissions",
                  description: "Advanced privacy controls coming soon. Currently using default health data permissions.",
                });
              }}
            >
              Manage
            </Button>
          </div>
        </Card>
      </div>
    </Card>
  );
}
