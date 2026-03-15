import { getVersion } from "@tauri-apps/api/app"
import { relaunch } from "@tauri-apps/plugin-process";
import { check, type DownloadEvent } from "@tauri-apps/plugin-updater";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import logo from "@/assets/app-icon.png";
import { cn } from "@/lib/utils";
import { APP_DESCRIPTION, APP_NAME } from "@/shared/constants";

import { Button } from "./ui/button";
import { Dialog, DialogContent } from "./ui/dialog";
import { Progress } from "./ui/progress";

export enum UpdateStatus {
  CHECKING = "CHECKING",
  AVAILABLE = "AVAILABLE",
  LATEST = "LATEST",
  ERROR = "ERROR",
}

export interface UpdateInfo {
  status: UpdateStatus;
  currentVersion: string;
  latestVersion?: string;
  error?: string;
}

interface VersionDisplayProps {
  className?: string;
}

export function VersionDisplay({ className }: VersionDisplayProps) {
  const [version, setVersion] = useState<string>("");
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo>({
    status: UpdateStatus.CHECKING,
    currentVersion: "",
    latestVersion: "",
  });
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);


  async function checkForUpdates() {
    try {
      setUpdateInfo((prev) => ({ ...prev, status: UpdateStatus.CHECKING }));
      const update = await check();
      if (update) {
        setUpdateInfo((prev) => ({ ...prev, status: UpdateStatus.AVAILABLE, latestVersion: update.version }));
      } else {
        setUpdateInfo((prev) => ({ ...prev, status: UpdateStatus.LATEST, latestVersion: version }));
      }
    } catch (error) {
      console.error("Failed to check for updates:", error);
      setUpdateInfo((prev) => ({ ...prev, status: UpdateStatus.ERROR, error: String(error) }));
    }
  }

  useEffect(() => {
    getVersion().then((v) => {
      setVersion(v);
      setUpdateInfo((prev) => ({ ...prev, currentVersion: v }));
    });

    checkForUpdates();

    const interval = setInterval(checkForUpdates, 1000 * 60 * 60)
    return () => clearInterval(interval);
  }, []);

  async function handleUpdate() {
    try {
      setIsUpdating(true);
      const update = await check();
      if (!update) {
        toast.error("No updates available.");
        return;
      }

      let downloadProgress = 0;
      let totalSize = 0;

      await update.downloadAndInstall((progress: DownloadEvent) => {
        switch (progress.event) {
          case "Started":
            if (progress.data.contentLength) {
              totalSize = progress.data.contentLength;
              console.log(`Started downloading ${totalSize} bytes`);
            }
            break;
          case "Progress":
            downloadProgress += progress.data.chunkLength;
            if (totalSize > 0) {
              const percent = (downloadProgress / totalSize) * 100;
              setUpdateProgress(percent);
            }
            break;
          case "Finished":
            console.log("Download finished");
            break;
        }
      })

      toast.success("Update completed. Restarting application...");
      await relaunch();
    } catch (error) {
      console.error("Failed to update:", error);
      toast.error("Failed to update the application. Please try again.");
      setUpdateInfo((prev) => ({ ...prev, status: UpdateStatus.ERROR, error: String(error) }));
    } finally {
      setIsUpdating(false);
      setShowUpdateDialog(false);
    }
  }

  function getStatusMessage() {
    switch (updateInfo.status) {
      case UpdateStatus.CHECKING:
        return (
          <div className="flex items-center gap-2 justify-center">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent"></div>
            <span>Checking for updates...</span>
          </div>
        );
      case UpdateStatus.AVAILABLE:
        return (
          <div className="text-center">
            A new version (v{updateInfo.latestVersion}) is available!
          </div>
        );
      case UpdateStatus.LATEST:
        return (
          <div className="text-center">You&apos;re running the latest version</div>
        );
      case UpdateStatus.ERROR:
        return (
          <div className="text-center text-red-500">
            Failed to check for updates: {updateInfo.error || "Unknown error"}
          </div>
        );
    }
  }

  return (
    <>
      <div className={cn("flex items-center gap-2 justify-center", className)}>
        <div
          className="relative cursor-pointer hover:bg-primary/10 px-1 py-0.5 rounded text-xs"
          onClick={() => setShowUpdateDialog(true)}
        >
          {updateInfo.status === UpdateStatus.AVAILABLE && (
            <span className="absolute -right-3 top-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
              </span>
            </span>
          )}
          v{version}
        </div>
      </div>

      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="w-[280px] rounded-xl bg-background backdrop-blur-sm [&>button]:text-foreground [&>button]:cursor-pointer [&>button:hover]:text-foreground/80">
          <div className="flex flex-col items-center gap-4 py-4">
            { }
            <div className="w-20 h-20 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <img src={logo} alt={APP_NAME} className="w-full h-full object-contain" />
            </div>

            { }
            <div className="space-y-3 w-full">
              <div className="text-center space-y-0.5">
                <h2 className="text-xl font-semibold text-foreground">{APP_NAME}</h2>
                <p className="text-xs text-gray-400">Version {version}</p>
                <p className="text-[10px] text-gray-500 max-w-[240px] mx-auto mt-2">
                  {APP_DESCRIPTION}
                </p>
              </div>

              { }
              <div className="text-xs text-foreground py-1.5">
                {getStatusMessage()}
              </div>

              { }
              {isUpdating && (
                <div className="space-y-1.5 px-3">
                  <Progress value={updateProgress} className="h-1" />
                  <p className="text-xs text-gray-400 text-center">
                    Downloading update: {Math.round(updateProgress)}%
                  </p>
                </div>
              )}

              { }
              {updateInfo.status === UpdateStatus.AVAILABLE && (
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUpdate}
                    disabled={isUpdating}
                    className="text-xs"
                  >
                    {isUpdating ? "Updating..." : "Update Now"}
                  </Button>
                </div>
              )}
            </div>

            { }
            <div className="text-[10px] text-gray-500 text-center">
              © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}