$(window).on("load", function () {
  const hostname = window.location.hostname || "";
  console.log("[SB EXT] content script loaded on", hostname, "url:", window.location.href);

  const $ctaContainer = $('.memberDownloadCta .memberDownloadCta-cta');
  if ($ctaContainer.length) {
    // Container for our selects
    const $selectContainer = $('<div>', {
      css: {
        marginTop: '10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }
    });

    const getAssetId = () => {
      const match = document.title.match(/SBV-\d+/);
      return match ? match[0] : null;
    };

    const $statusContainer = $('<div>', {
      id: 'sb-video-status',
      css: {
        marginTop: '10px',
        display: 'flex',
        alignItems: 'center',
        textAlign:'start',
        justifyContent: 'space-between',
        padding: '10px 12px',
        borderRadius: '10px',
        marginBottom:'20px',
        background: 'linear-gradient(90deg, #020617, #111827)',
        color: '#e5e7eb',
        fontSize: '12px',
        boxShadow: '0 8px 16px rgba(15, 23, 42, 0.35)',
        border: '1px solid rgba(148, 163, 184, 0.6)',
        gap: '10px',
        transition: 'border-color 150ms ease, box-shadow 150ms ease'
      }
    });

    const $statusContent = $('<div>', {
      css: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        overflow: 'hidden'
      }
    });

    const $statusTitle = $('<div>', {
      text: 'Library sync status',
      css: {
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        color: '#9ca3af'
      }
    });

    const $badgeRow = $('<div>', {
      css: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap'
      }
    });

    const makeBadge = (label) => $('<span>', {
      text: label,
      css: {
        padding: '3px 0px',
        fontSize: '11px',
        lineHeight: '1.1',
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        maxWidth: '180px',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden'
      }
    });

    const makeDot = () => $('<span>', {
      css: {
        width: '6px',
        height: '6px',
        borderRadius: '9999px',
        backgroundColor: '#6b7280',
        flexShrink: 0
      }
    });

    const $videoBadge = makeBadge('Video');
    const $videoDot = makeDot();
    $videoBadge.prepend($videoDot);

    const $fileBadge = makeBadge('File');
    const $fileDot = makeDot();
    $fileBadge.prepend($fileDot);

    const $titleBadge = makeBadge('Title');

    $badgeRow.append($videoBadge).append($fileBadge).append($titleBadge);

    const $statusText = $('<div>', {
      css: {
        fontSize: '11px',
        color: '#9ca3af',
        maxWidth: '260px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      },
      text: 'Checking video status...'
    });

    $statusContent.append($statusTitle).append($badgeRow).append($statusText);

    const $refreshBtn = $('<button>', {
      type: 'button',
      css: {
        border: 'none',
        backgroundColor: '#22c55e',
        color: '#022c22',
        borderRadius: '9999px',
        width: '30px',
        height: '30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontSize: '14px',
        boxShadow: '0 8px 16px rgba(16, 185, 129, 0.35)',
        transition: 'transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease'
      },
      html: '&#10227;'
    });

    $refreshBtn.on('mouseenter', function () {
      $(this).css({
        transform: 'translateY(-1px) rotate(-15deg)',
        boxShadow: '0 12px 24px rgba(16, 185, 129, 0.42)'
      });
    });

    $refreshBtn.on('mouseleave', function () {
      $(this).css({
        transform: 'translateY(0) rotate(0deg)',
        boxShadow: '0 8px 16px rgba(16, 185, 129, 0.35)'
      });
    });

    $statusContainer.append($statusContent).append($refreshBtn);
    $ctaContainer.prepend($statusContainer);

    const setStatusFromPayload = (payload) => {
      let borderColor = '#ef4444';
      let videoColor = '#ef4444';
      let fileColor = '#ef4444';
      let titleColor = '#6b7280';
      let description = 'Unable to load video status';
      let titleText = 'Not synced';

      const payloadOk = !!payload;
      const videoExist = payloadOk && !!payload.video_exist;
      const fileExist = payloadOk && !!payload.file_exist;
      const video = payloadOk && payload.video ? payload.video : null;

      if (payloadOk) {
        if (videoExist && fileExist) {
          borderColor = '#22c55e';
          videoColor = '#22c55e';
          fileColor = '#22c55e';
          titleColor = '#e5e7eb';
          titleText = 'In library';
          description = 'Video and file are synced in your library.';
        } else if (videoExist || fileExist) {
          borderColor = '#f97316';
          videoColor = videoExist ? '#f97316' : '#6b7280';
          fileColor = fileExist ? '#f97316' : '#6b7280';
          titleColor = '#fbbf24';
          titleText = 'Partial match';
          description = 'Only one of the video or file is present.';
        } else {
          borderColor = '#ef4444';
          videoColor = '#ef4444';
          fileColor = '#ef4444';
          titleColor = '#fca5a5';
          titleText = 'Not found';
          description = 'Video is not yet in your library.';
        }
      }

      $statusContainer.css('borderColor', borderColor);
      $statusContainer.css('boxShadow', '0 10px 18px rgba(15, 23, 42, 0.45)');

      $videoDot.css('backgroundColor', videoColor);
      $fileDot.css('backgroundColor', fileColor);

      $videoBadge.css('borderColor', videoColor);
      $fileBadge.css('borderColor', fileColor);

      if (video && video.title) {
        $titleBadge.text('Title: ' + video.title);
        $titleBadge.css('borderColor', titleColor);
      } else {
        $titleBadge.text('Title: —');
        $titleBadge.css('borderColor', '#4b5563');
      }

      $statusTitle.text(titleText);
      $statusTitle.css('color', titleColor);

      $statusText.text(description);
    };

    const callCheckVideoStatus = () => {
      const assetId = getAssetId();

      if (!assetId) {
        $statusTitle.text('No asset id');
        $statusTitle.css('color', '#fca5a5');
        $statusText.text('Unable to detect SBV asset id from this page.');
        $statusContainer.css('borderColor', '#ef4444');
        return;
      }

      $refreshBtn.prop('disabled', true);
      $refreshBtn.css({
        opacity: '0.7',
        transform: 'translateY(0) rotate(-120deg)',
        boxShadow: '0 6px 12px rgba(16, 185, 129, 0.25)'
      });
      $statusTitle.text('Checking...');
      $statusTitle.css('color', '#a5b4fc');
      $statusText.text('Contacting your library service...');

      chrome.runtime.sendMessage({ action: "CHECK_VIDEO_STATUS", assetId: assetId }, (response) => {
        $refreshBtn.prop('disabled', false);
        $refreshBtn.css({
          opacity: '1',
          transform: 'translateY(0) rotate(0deg)',
          boxShadow: '0 8px 16px rgba(16, 185, 129, 0.35)'
        });

        if (chrome.runtime.lastError) {
          console.error('Error checking video status:', chrome.runtime.lastError);
          $statusTitle.text('Error');
          $statusTitle.css('color', '#fca5a5');
          $statusText.text('Unable to reach your library service.');
          $statusContainer.css('borderColor', '#ef4444');
          return;
        }

        if (response && response.success) {
          setStatusFromPayload(response.data);
        } else {
          console.error('Failed to load video status:', response ? response.error : 'Unknown error');
          $statusTitle.text('Error');
          $statusTitle.css('color', '#fca5a5');
          $statusText.text('Unable to reach your library service.');
          $statusContainer.css('borderColor', '#ef4444');
        }
      });
    };

    $refreshBtn.on('click', callCheckVideoStatus);

    callCheckVideoStatus();

    const $categorySelect = $('<select>', {
      id: 'sb-category-select',
      multiple: true,
      class: 'rounded-lg border p-2',
      css: { width: '100%', color: '#000' }
    });

    const $subcategorySelect = $('<select>', {
      id: 'sb-subcategory-select',
      multiple: true,
      class: 'rounded-lg border p-2',
      css: { width: '100%', color: '#000' }
    });

    $selectContainer.append($('<div>', { text: 'Categories', css: { fontSize: '12px', fontWeight: 'bold' } }))
      .append($categorySelect)
      .append($('<div>', { text: 'Sub-categories', css: { fontSize: '12px', fontWeight: 'bold', marginTop: '8px' } }))
      .append($subcategorySelect);
    $ctaContainer.append($selectContainer);
    
    const existingStyle = document.getElementById('sb-select2-style');
    if (!existingStyle) {
      const style = document.createElement('style');
      style.id = 'sb-select2-style';
      style.textContent = `
        .select2-container .select2-selection__choice { color: #000 !important; }
        .select2-container .select2-selection__rendered { color: #000 !important; }
        .select2-container .select2-results__option[aria-selected="true"] { color: #000 !important; }
        .select2-container .select2-results__option--highlighted { color: #000 !important; }
      `;
      document.head.appendChild(style);
    }

    // Initialize Select2
    const initSelect2 = () => {
      $categorySelect.select2({
        placeholder: "Select Categories",
        allowClear: true,
        width: '100%',
        closeOnSelect: false // Keep open for multiple selection
      });
      $subcategorySelect.select2({
        placeholder: "Select Sub-categories",
        allowClear: true,
        width: '100%',
        closeOnSelect: false // Keep open for multiple selection
      });
    };

    let categoriesData = [];

    // Fetch categories from background script
    chrome.runtime.sendMessage({ action: "GET_CATEGORIES" }, (response) => {
      if (response && response.success) {
        categoriesData = response.data;
        $categorySelect.empty(); // Clear existing
        categoriesData.forEach(cat => {
          $categorySelect.append($('<option>', {
            value: cat.id,
            text: cat.name
          }));
        });
        initSelect2();
      } else {
        console.error("Failed to fetch categories:", response ? response.error : "Unknown error");
      }
    });

    // Handle category change
    $categorySelect.on('change', function () {
      const selectedCatIds = $(this).val() || [];
      const previousSubcatIds = $subcategorySelect.val() || [];
      
      console.log("Selected Categories:", selectedCatIds);
      
      $subcategorySelect.empty();

      if (selectedCatIds.length > 0) {
        selectedCatIds.forEach(catId => {
          const category = categoriesData.find(cat => cat.id == catId);
          if (category && category.sub_categories) {
            const $group = $('<optgroup>', { label: category.name });
            category.sub_categories.forEach(sub => {
              const isSelected = previousSubcatIds.includes(sub.id.toString());
              $group.append($('<option>', {
                value: sub.id,
                text: sub.name,
                selected: isSelected
              }));
            });
            $subcategorySelect.append($group);
          }
        });
      }
      $subcategorySelect.trigger('change.select2'); // Specific Select2 trigger
    });

    // Create 'Get Filename' button
    const $filenameBtn = $('<button>', {
      class: 'PrimaryButton rounded-lg',
      type: 'button',
      text: 'Save Video',
      css: {
        marginTop: '10px',
        marginLeft: '0px',
        backgroundColor: '#2ecc71' // Green to distinguish
      },
      click: function () {
        const categoryIds = $categorySelect.val() || [];
        const subcategoryIds = $subcategorySelect.val() || [];

        if (categoryIds.length === 0) {
          alert("Please select at least one category");
          return;
        }

        const videoTitle = $('.stockItemInfo-title').data('selenium-value');
        const keywords = $('meta[name="keywords"]').attr('content');
        const thumbnailImage = $('meta[property="og:image"]').attr('content');
        const durationTime = $('.duration').first().text().trim();
        const [minutes, seconds] = durationTime.split(':').map(Number);
        const totalSeconds = (minutes * 60) + seconds;

        const formatDetails = $('input[name="formatselector"]:checked').closest('.formatSelector-row').find('.text-xs').text().trim();
        console.log("Format Details:", formatDetails);

        // Extract Asset ID
        const assetIdMatch = document.title.match(/SBV-\d+/);
        const assetId = assetIdMatch ? assetIdMatch[0] : null;
        console.log("Asset ID:", assetId);
        console.log("durationTime:", durationTime);
        console.log("totalSeconds:", totalSeconds);


        chrome.runtime.sendMessage({ action: "GET_LAST_DOWNLOAD" }, (response) => {
          if (chrome.runtime.lastError) {
            console.error("Error:", chrome.runtime.lastError.message);
            return;
          }
          if (response && response.filename) {
            const fileName = response.filename.replace(/^.*[\\/]/, '');
            const filePath = response.filename;

            console.log("Last Downloaded File Name:", fileName);
            console.log("thumbnailImage:", thumbnailImage);

            // Send data to background script to handle CORS/PNA
            chrome.runtime.sendMessage({
              action: "SAVE_VIDEO_DATA",
              data: {
                title: videoTitle,
                assetId: assetId,
                file_name: fileName,
                file_path: filePath,
                keywords: keywords,
                thumbnail: thumbnailImage,
                duration: totalSeconds,
                video_quality: formatDetails,
                category_ids: categoryIds,
                subcategory_ids: subcategoryIds
              }
            }, (response) => {
              if (chrome.runtime.lastError) {
                console.error('Error sending message:', chrome.runtime.lastError);
                $filenameBtn.text('Error Saving');
                return;
              }

              if (response && response.success) {
                console.log('Data saved successfully:', response.data);
                $filenameBtn.text('Saved!');
                setTimeout(() => $filenameBtn.text('Get Filename'), 3000);
              } else {
                console.error('Error saving data:', response ? response.error : 'Unknown error');
                $filenameBtn.text('Error Saving');
              }
            });

          } else {
            console.log("No recent downloads found.");
          }
        });
      }
    });

    $ctaContainer.append($filenameBtn);
  }
});
