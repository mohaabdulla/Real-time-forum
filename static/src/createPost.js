document.getElementById('create-post-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;

    const selectedCategories = Array.from(
        document.querySelectorAll('input[name="categories"]:checked')
    ).map(checkbox => checkbox.value);

    if (selectedCategories.length === 0) {
        alert('Please select at least one category');
        return;
    }

    try {
        const response = await fetch('/create-post', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                content,
                categories: selectedCategories,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to create post');
        }

        const result = await response.json();
        alert('Post created successfully!');

        document.getElementById('post-title').value = '';
        document.getElementById('post-content').value = '';
        document.querySelectorAll('input[name="categories"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        window.location.href = '/home';
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to create post');
    }
});
