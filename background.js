chrome.runtime.onInstalled.addListener(() => {
    chrome.action.setBadgeText({
      text: "ON",
    });
  });

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "GET_LAST_DOWNLOAD") {
    chrome.downloads.search({
      limit: 1,
      orderBy: ["-startTime"]
    }, (items) => {
      if (items && items.length > 0) {
        sendResponse({ filename: items[0].filename });
      } else {
        sendResponse({ filename: null });
      }
    });
    return true; // Required for async sendResponse
  }

  if (request.action === "GET_CATEGORIES") {
    fetch('http://inertiajs-footage.test/api/categories', {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })
    .then(response => response.json())
    .then(data => sendResponse({ success: true, data: data }))
    .catch(error => sendResponse({ success: false, error: error.toString() }));
    return true;
  }

  if (request.action === "SAVE_VIDEO_DATA") {
    fetch('http://inertiajs-footage.test/api/video/create', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(request.data)
    })
    .then(async response => {
      console.log(response);
      
        if (!response.ok) {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                const errorData = await response.json();
                console.error("Laravel Validation Error:", errorData);
                
                let errorMessage = errorData.message || 'Unknown Error';
                
                if (errorData.errors) {
                    const formattedErrors = Object.values(errorData.errors)
                        .flat()
                        .join('\n');
                    errorMessage += `\n${formattedErrors}`;
                }
                
                throw new Error(errorMessage);
            }
            throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => sendResponse({ success: true, data: data }))
    .catch(error => {
      console.log(error);      
      sendResponse({ success: false, error: error.toString() })
    });
    
    return true; // Keep channel open for async response
  }

  if (request.action === "CHECK_VIDEO_STATUS") {
    if (!request.assetId) {
      sendResponse({ success: false, error: 'Missing assetId' });
      return;
    }

    const url = 'http://inertiajs-footage.test/api/' + encodeURIComponent(request.assetId) + '/check-video';

    fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })
      .then(response => response.json())
      .then(data => sendResponse({ success: true, data: data }))
      .catch(error => sendResponse({ success: false, error: error.toString() }));
    return true;
  }
});

console.log('Story Block background script loaded');
  
