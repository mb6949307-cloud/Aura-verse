import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <div className="fixed right-0 bottom-0 m-4 p-4 z-50">
      {(offlineReady || needRefresh) && (
        <div className="p-4 rounded-lg bg-black/50 backdrop-blur-md border border-indigo-500/50 shadow-lg text-left text-white">
          <div className="mb-2">
            {offlineReady ? (
              <span className="text-green-300">Anime Verse is ready to work offline!</span>
            ) : (
              <span className="text-indigo-300">New version available, click on reload button to update.</span>
            )}
          </div>
          <div className="flex gap-2">
            {needRefresh && (
              <button
                className="px-3 py-1 text-sm bg-indigo-500/50 hover:bg-indigo-500/80 rounded-md transition-colors"
                onClick={() => updateServiceWorker(true)}
              >
                Reload
              </button>
            )}
            <button className="px-3 py-1 text-sm bg-white/10 hover:bg-white/20 rounded-md transition-colors" onClick={() => close()}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReloadPrompt;