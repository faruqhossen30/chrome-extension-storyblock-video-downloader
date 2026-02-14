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
