<div class="login_left_column">
	<h3><?php echo __("login_welcome_headerleft"); ?></h3>

	<p>
		<?php echo __("login_welcome_text"); ?>
	</p>
</div>

<div class="login_right_column">
	<h3><?php echo __("login_welcome_headerright"); ?></h3>
	<input type="text" name="username" class="login_username" value="<?php echo __("login_input_username"); ?>" /><br />
	<input type="password" name="password" class="login_password" value="<?php echo __("login_input_password"); ?>" /><br />
	<div class="login_erro_message"></div>
	<div class="login_submit"><?php echo __("login_sign_in"); ?></div>
	
	<p class="login_notes">
		<a href="retrieve_pasword"><?php echo __("login_note_forgotpsw"); ?></a><br />
		New to epicnetwork? <a href="register">Create account</a>
	</p>
</div>

<script>
	current_script = "login";
	current_css = "login";
	
	loader.load("media/css/pages/login.css", "css");
	loader.load("media/javascript/pages/login.js", "javascript");
</script>