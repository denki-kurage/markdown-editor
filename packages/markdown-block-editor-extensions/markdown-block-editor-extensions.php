<?php
/**
 * Plugin Name:       Markdown with Block Editor Extensions
 * Description:       Example block scaffolded with Create Block tool.
 * Version:           0.1.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            The WordPress Contributors
 * License:           Kurage Licence
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       markdown-block-editor-extensions
 *
 * @package CreateBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

add_action(
	'init',
	function () {

		$pdir = plugin_dir_path( __FILE__ );

		$x = register_block_type( __DIR__ . '/build' );

		$handle = generate_block_asset_handle( 'denkikurage/markdown-block-editor-extensions', 'editorScript' );

		wp_set_script_translations(
			$handle,
			'markdown-block-editor-extensions',
			$pdir . 'languages'
		);
		

		wp_localize_script($handle, 'MarkdownBlockEditor', [
			'monacoUrl' => esc_url_raw( plugins_url( 'build/vs', __FILE__ ) )
		]);
	}
);


add_action( 'init', function(){

	

/*
	load_plugin_textdomain(
		'markdown-block-editor',
		false,
		'markdown-block-editor/languages'
	);
*/

	//$x = register_block_type( __DIR__ . '/build/kurage' );
	//$handle = $x->editor_script_hadn


	

});








define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );

