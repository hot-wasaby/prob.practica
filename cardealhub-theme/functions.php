<?php
function cardealhub_theme_setup() {
    add_theme_support('post-thumbnails');
    add_theme_support('title-tag');
    add_theme_support('custom-logo');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list'));
}

add_action('after_setup_theme', 'cardealhub_theme_setup');

function cardealhub_enqueue_scripts() {
    wp_enqueue_style('cardealhub-style', get_stylesheet_uri());
    wp_enqueue_script('cardealhub-script', get_template_directory_uri() . '/js/script.js', array('jquery'), '1.0', true);
    wp_localize_script('cardealhub-script', 'cardealhub_ajax', array(
        'ajax_url' => admin_url('admin-ajax.php'),
        'nonce' => wp_create_nonce('cardealhub_nonce')
    ));
}

add_action('wp_enqueue_scripts', 'cardealhub_enqueue_scripts');

// Custom Post Type for Cars
function create_car_post_type() {
    register_post_type('car',
        array(
            'labels' => array(
                'name' => __('Cars'),
                'singular_name' => __('Car')
            ),
            'public' => true,
            'has_archive' => true,
            'supports' => array('title', 'editor', 'thumbnail'),
            'menu_icon' => 'dashicons-car',
        )
    );

    // Add custom fields for car data
    add_action('add_meta_boxes', 'car_meta_boxes');
    add_action('save_post', 'save_car_meta');
}

add_action('init', 'create_car_post_type');

function car_meta_boxes() {
    add_meta_box('car_details', 'Car Details', 'car_details_callback', 'car', 'normal', 'high');
}

function car_details_callback($post) {
    wp_nonce_field('car_details_nonce', 'car_details_nonce');
    $brand = get_post_meta($post->ID, 'brand', true);
    $model = get_post_meta($post->ID, 'model', true);
    $year = get_post_meta($post->ID, 'year', true);
    $fuel_consumption = get_post_meta($post->ID, 'fuel_consumption', true);
    $engine_type = get_post_meta($post->ID, 'engine_type', true);
    $price = get_post_meta($post->ID, 'price', true);
    ?>
    <p><label for="brand">Brand:</label><input type="text" id="brand" name="brand" value="<?php echo esc_attr($brand); ?>" /></p>
    <p><label for="model">Model:</label><input type="text" id="model" name="model" value="<?php echo esc_attr($model); ?>" /></p>
    <p><label for="year">Year:</label><input type="number" id="year" name="year" value="<?php echo esc_attr($year); ?>" /></p>
    <p><label for="fuel_consumption">Fuel Consumption (L/100km):</label><input type="number" step="0.1" id="fuel_consumption" name="fuel_consumption" value="<?php echo esc_attr($fuel_consumption); ?>" /></p>
    <p><label for="engine_type">Engine Type:</label><select id="engine_type" name="engine_type">
        <option value="Petrol" <?php selected($engine_type, 'Petrol'); ?>>Petrol</option>
        <option value="Diesel" <?php selected($engine_type, 'Diesel'); ?>>Diesel</option>
        <option value="Hybrid" <?php selected($engine_type, 'Hybrid'); ?>>Hybrid</option>
    </select></p>
    <p><label for="price">Price (€):</label><input type="number" id="price" name="price" value="<?php echo esc_attr($price); ?>" /></p>
    <?php
}

function save_car_meta($post_id) {
    if (!isset($_POST['car_details_nonce']) || !wp_verify_nonce($_POST['car_details_nonce'], 'car_details_nonce')) return;
    if (!current_user_can('edit_post', $post_id)) return;

    $fields = array('brand', 'model', 'year', 'fuel_consumption', 'engine_type', 'price');
    foreach ($fields as $field) {
        if (isset($_POST[$field])) {
            update_post_meta($post_id, $field, sanitize_text_field($_POST[$field]));
        }
    }
}

// AJAX for loading cars
function load_cars_ajax() {
    $args = array(
        'post_type' => 'car',
        'posts_per_page' => -1,
    );
    $query = new WP_Query($args);
    $cars = array();
    if ($query->have_posts()) {
        while ($query->have_posts()) {
            $query->the_post();
            $cars[] = array(
                'id' => get_the_ID(),
                'brand' => get_post_meta(get_the_ID(), 'brand', true),
                'model' => get_post_meta(get_the_ID(), 'model', true),
                'year' => get_post_meta(get_the_ID(), 'year', true),
                'fuelConsumption' => get_post_meta(get_the_ID(), 'fuel_consumption', true),
                'engineType' => get_post_meta(get_the_ID(), 'engine_type', true),
                'price' => get_post_meta(get_the_ID(), 'price', true),
                'image' => get_the_post_thumbnail_url(get_the_ID(), 'medium'),
            );
        }
    }
    wp_reset_postdata();
    wp_send_json($cars);
}

add_action('wp_ajax_load_cars', 'load_cars_ajax');
add_action('wp_ajax_nopriv_load_cars', 'load_cars_ajax');

// Handle form submission for contact
function handle_contact_form() {
    if (isset($_POST['name']) && isset($_POST['email']) && isset($_POST['model']) && isset($_POST['date'])) {
        $name = sanitize_text_field($_POST['name']);
        $email = sanitize_email($_POST['email']);
        $model = sanitize_text_field($_POST['model']);
        $date = sanitize_text_field($_POST['date']);

        // Here you can save to database or send email
        // For now, just return success
        wp_send_json(array('success' => true));
    }
    wp_send_json(array('success' => false));
}

add_action('wp_ajax_submit_contact', 'handle_contact_form');
add_action('wp_ajax_nopriv_submit_contact', 'handle_contact_form');
?>
