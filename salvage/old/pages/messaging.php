<div class="messaging_header">
	<h3 class="displayInline">Messaging</h3>

	<a class="<?php echo $section; ?> messaging_inbox displayInline" href="messaging/inbox">Inbox</a>
	<a class="<?php echo $section; ?> messaging_sent displayInline" href="messaging/sent">Sent</a>
	<a class="<?php echo $section; ?> messaging_deleted displayInline" href="messaging/deleted">Deleted</a>

	<div class="messaging_search">
		<input type="text" value="Search" class="messaging_search_input">
		<button class="messaging_search_button"></button>
	</div>
</div>

<ul class="messaging_list">
	<?php echo $list; ?>
</ul>

<?php if($pagination['pages'] > 1){ ?>
	<div class="messaging_pagination">
		<div class="messaging_pagination_pages displayInline">
			<span class="messaging_pagination_current"><?php echo $page; ?></span>
			out of
			<span class="messaging_pagination_current"><?php echo $pagination['pages']; ?></span>
		</div>

		<a href="messaging/<?php echo $prev_page; ?>" class="messaging_pagination_prev displayInline"></a><a href="messaging/<?php echo $next_page; ?>" class="messaging_pagination_next displayInline"></a>
	</div>
<?php } ?>

<script>
	current_script = "messaging";
	current_css = "messaging";

	loader.load("media/css/pages/messaging.css", "css");
	loader.load("media/javascript/pages/messaging.js", "javascript");
</script>