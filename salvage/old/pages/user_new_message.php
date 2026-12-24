<div class="new_message_header">
	<h3>New Message</h3>
	<a href="messaging/inbox">Inbox (0)</a>
	<a href="messaging/sent">Sent</a>
	<a href="messaging/deleted">Deleted</a>
</div>

<input class="new_message_username" type="text" value="<?php echo $username; ?>" />

<textarea class="new_message_textarea">Type your message here</textarea>

<div class="new_message_footer">
	<div class="attach displayInline"></div>
	<div class="attach_text displayInline">Attach</div>
	
	<button class="send"></button>
	<button class="cancel">Cancel</button>
	<div class="new_message_notification"></div>
</div>

<script>
	current_script = "write-message-to";
	current_css = "write-message-to";

	loader.load("media/css/pages/write-message-to.css", "css");
	loader.load("media/javascript/pages/write-message-to.js", "javascript");
</script>