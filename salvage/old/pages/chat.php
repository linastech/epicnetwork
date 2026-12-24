<div class="chat_left displayInline">
	<div class="chat_header">
		<h3 class="displayInline">Conversation</h3>

		<a href="">New</a>
		<a href="">Delete</a>
		<a href="">Block</a>
		<a href="">Mark as spam</a>
		<a href="">back to messages</a>
	</div>

	<div class="chat_container">
		<ul class="chat_v1 chat_content">
			<?php echo $conversation; ?>
		</ul>
	</div>

	<div class="chat_footer">
		<div class="chat_change_version">
			<button id="1" class="chat_style_button chat_change_v1 active"></button>
			<button id="2" class="chat_style_button chat_change_v2"></button>
		</div>

		<textarea class="chat_write_message" >Type your message here</textarea>

		<div class="chat_attach_container">
			<button class="chat_attach_file displayInline"></button>
			<button class="chat_attach_photo displayInline"></button>
		</div>
	</div>
</div><div 

class="chat_right displayInline">
	<h3>Messaging</h3>

	<ul class="chat_history">
		<?php echo $history['html']; ?>
	</ul>
</div>

<input type="hidden" class="chat_user_id" value="<?php echo $username; ?>" />

<script>
	current_script = "chat";
	current_css = "chat";

	loader.load("media/css/pages/chat.css", "css");
	loader.load("media/javascript/pages/chat.js", "javascript");
</script>