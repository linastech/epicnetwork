  <div class="settings_header">
	<h3>Settings</h3>

	<a href="settings/overview" style="text-decoration:underline;">Overview</a>
	<a href="settings/notifications">Notifications</a>
	<a href="settings/board">Board</a>
	<a href="settings/pages">Pages</a>
	<a href="settings/email">Email</a>
	<a href="settings/privacy">Privacy</a>
</div>

<div class="settings_content_container">
	<div class="settings_overview_leftc">
		<img src="<?php echo $user->profile_picture; ?>" />

		<div class="settings_profile_picture"></div>
	</div>

	<fieldset class="settings_overview_middlec">
		
		<label>Name</label>
		<div class="settings_clear">
			<input type="text" name="first_name" class="first_name" data-default="First" value="<?php echo $user->first_name; ?>" />
			<input type="text" name="last_name" class="last_name" data-default="Last" value="<?php echo $user->last_name; ?>" />
		</div>
				
		<label>Username / Page name</label>
		<input type="text" name="page_name" class="settings_page_name" data-default="Example: epicnetwork@epicnetwork.com" value="<?php echo $user->page_link; ?>" />
		
		<label>Your email adress</label>
		<input type="text" name="page_name" class="settings_email" data-default="Exmple: epicnetwork@epicnetwork.com" value="<?php echo $user->email; ?>" />
		
		<label>Password</label>
		<input type="text" name="page_name" class="settings_password" data-default="Change" value="Change" />
		
		<label>Gender</label>
		<div class="settings_clear">
			<div class="settings_gender_male displayInline <?php echo ($user->gender == "male" ? "active" : ""); ?>" id="male">
				Male
				<div class="register_bubble"></div>
			</div>
			<div class="settings_gender_female displayInline <?php echo ($user->gender == "female" ? "active" : ""); ?>" id="female">
				Female
				<div class="register_bubble"></div>
			</div>
		</div>

		<label >Birth date</label>

		<div class="settings_date_wrapper">
			<select class="settings_birth_day" name="date_day">
				<?php for($i = 1; $i <= 31; $i++) echo '<option value="'.$i.'">'.$i.'</option>';?>
			</select>
					
			<select class="settings_birth_month" name="date_month">
				<option value="January">January</option>
				<option value="February">February</option>
				<option value="March">March</option>
				<option value="April">April</option>
				<option value="May">May</option>
				<option value="June">June</option>
				<option value="July">July</option>
				<option value="August">August</option>
				<option value="September">September</option>
				<option value="October">October</option>
				<option value="November">November</option>
				<option value="December">December</option>
			</select>
			
			<select class="settings_birth_year" name="date_year">
				<?php for($i = date("Y"); $i >= 1940; $i--) echo '<option value="'.$i.'">'.$i.'</option>';?>
			</select>
		</div>

		<label>Interests</label>
		<div class="settings_interests"></div>

		<label>Work and Education</label>
		<input type="text" name="page_name" class="settings_education" value="Add your work or education" />
		
		<div class="settings_close_account_container">
			<a href="">Hide account</a>
			<a href="">Close account</a>
		</div>
		
	</fieldset>

	<fieldset class="settings_overview_rightc">
		
		<label>Page link</label>
		<input type="text" name="page_link" class="page_link" value="<?php echo $user->page_link; ?>" />
		
		<label>Description</label>
		<textarea class="description"><?php echo $user->description; ?></textarea>
		
		<label>Mobile phone</label>
		<input type="text" class="settings_phone" data-default="Example: +447424175428" value="<?php echo $user->mobile_phone; ?>" />

		<label>Location</label>
		<select class="settings_location" name="country">
			<option value='Russia'>Russia</option>
			<option value='Ukraine'>Ukraine</option>
			<option value='Belarus'>Belarus</option>
			<option value='Kazakhstan'>Kazakhstan</option>
			<option value='Azerbaijan'>Azerbaijan</option>
			<option value='Armenia'>Armenia</option>
			<option value='Georgia'>Georgia</option>
			<option value='Israel'>Israel</option>
			<option value='USA'>USA</option>
			<option value='Germany'>Germany</option>
			<option value='Kyrgyzstan'>Kyrgyzstan</option>
			<option value='Latvia'>Latvia</option>
			<option value='Lithuania'>Lithuania</option>
			<option value='Estonia'>Estonia</option>
			<option value='Moldova'>Moldova</option>
			<option value='Tajikistan'>Tajikistan</option>
			<option value='Turkmenistan'>Turkmenistan</option>
			<option value='Uzbekistan'>Uzbekistan</option>
			<option value='Afghanistan'>Afghanistan</option>
			<option value='Albania'>Albania</option>
			<option value='Algeria'>Algeria</option>
			<option value='American Samoa'>American Samoa</option>
			<option value='Andorra'>Andorra</option>
			<option value='Angola'>Angola</option>
			<option value='Anguilla'>Anguilla</option>
			<option value='Antigua and Barbuda'>Antigua and Barbuda</option>
			<option value='Argentina'>Argentina</option>
			<option value='Armenia'>Armenia</option>
			<option value='Aruba'>Aruba</option>
			<option value='Australia'>Australia</option>
			<option value='Austria'>Austria</option>
			<option value='Azerbaijan'>Azerbaijan</option>
			<option value='Bahamas'>Bahamas</option>
			<option value='Bahrain'>Bahrain</option>
			<option value='Bangladesh'>Bangladesh</option>
			<option value='Barbados'>Barbados</option>
			<option value='Belarus'>Belarus</option>
			<option value='Belgium'>Belgium</option>
			<option value='Belize'>Belize</option>
			<option value='Benin'>Benin</option>
			<option value='Bermuda'>Bermuda</option>
			<option value='Bhutan'>Bhutan</option>
			<option value='Bolivia'>Bolivia</option>
			<option value='Bonaire, Sint Eustatius and Saba'>Bonaire, Sint Eustatius and Saba</option>
			<option value='Bosnia and Herzegovina'>Bosnia and Herzegovina</option>
			<option value='Botswana'>Botswana</option>
			<option value='Brazil'>Brazil</option>
			<option value='British Virgin Islands'>British Virgin Islands</option>
			<option value='Brunei Darussalam'>Brunei Darussalam</option>
			<option value='Bulgaria'>Bulgaria</option>
			<option value='Burkina Faso'>Burkina Faso</option>
			<option value='Burundi'>Burundi</option>
			<option value='Cambodia'>Cambodia</option>
			<option value='Cameroon'>Cameroon</option>
			<option value='Canada'>Canada</option>
			<option value='Cape Verde'>Cape Verde</option>
			<option value='Cayman Islands'>Cayman Islands</option>
			<option value='Central African Republic'>Central African Republic</option>
			<option value='Chad'>Chad</option>
			<option value='Chile'>Chile</option>
			<option value='China'>China</option>
			<option value='Colombia'>Colombia</option>
			<option value='Comoros'>Comoros</option>
			<option value='Congo'>Congo</option>
			<option value='Congo, Democratic Republic'>Congo, Democratic Republic</option>
			<option value='Cook Islands'>Cook Islands</option>
			<option value='Costa Rica'>Costa Rica</option>
			<option value='Croatia'>Croatia</option>
			<option value='Cuba'>Cuba</option>
			<option value='Cyprus'>Cyprus</option>
			<option value='Czech Republic'>Czech Republic</option>
			<option value='Denmark'>Denmark</option>
			<option value='Djibouti'>Djibouti</option>
			<option value='Dominica'>Dominica</option>
			<option value='Dominican Republic'>Dominican Republic</option>
			<option value='East Timor'>East Timor</option>
			<option value='Ecuador'>Ecuador</option>
			<option value='Egypt'>Egypt</option>
			<option value='El Salvador'>El Salvador</option>
			<option value='Equatorial Guinea'>Equatorial Guinea</option>
			<option value='Eritrea'>Eritrea</option>
			<option value='Estonia'>Estonia</option>
			<option value='Ethiopia'>Ethiopia</option>
			<option value='Falkland Islands'>Falkland Islands</option>
			<option value='Faroe Islands'>Faroe Islands</option>
			<option value='Fiji'>Fiji</option>
			<option value='Finland'>Finland</option>
			<option value='France'>France</option>
			<option value='French Guiana'>French Guiana</option>
			<option value='French Polynesia'>French Polynesia</option>
			<option value='Gabon'>Gabon</option>
			<option value='Gambia'>Gambia</option>
			<option value='Georgia'>Georgia</option>
			<option value='Germany'>Germany</option>
			<option value='Ghana'>Ghana</option>
			<option value='Gibraltar'>Gibraltar</option>
			<option value='Greece'>Greece</option>
			<option value='Greenland'>Greenland</option>
			<option value='Grenada'>Grenada</option>
			<option value='Guadeloupe'>Guadeloupe</option>
			<option value='Guam'>Guam</option>
			<option value='Guatemala'>Guatemala</option>
			<option value='Guinea'>Guinea</option>
			<option value='Guinea-Bissau'>Guinea-Bissau</option>
			<option value='Guyana'>Guyana</option>
			<option value='Haiti'>Haiti</option>
			<option value='Honduras'>Honduras</option>
			<option value='Hong Kong'>Hong Kong</option>
			<option value='Hungary'>Hungary</option>
			<option value='Iceland'>Iceland</option>
			<option value='India'>India</option>
			<option value='Indonesia'>Indonesia</option>
			<option value='Iran'>Iran</option>
			<option value='Iraq'>Iraq</option>
			<option value='Ireland'>Ireland</option>
			<option value='Isle of Man'>Isle of Man</option>
			<option value='Israel'>Israel</option>
			<option value='Italy'>Italy</option>
			<option value='Jamaica'>Jamaica</option>
			<option value='Japan'>Japan</option>
			<option value='Jordan'>Jordan</option>
			<option value='Kazakhstan'>Kazakhstan</option>
			<option value='Kenya'>Kenya</option>
			<option value='Kiribati'>Kiribati</option>
			<option value='Kuwait'>Kuwait</option>
			<option value='Kyrgyzstan'>Kyrgyzstan</option>
			<option value='Laos'>Laos</option>
			<option value='Latvia'>Latvia</option>
			<option value='Lebanon'>Lebanon</option>
			<option value='Lesotho'>Lesotho</option>
			<option value='Liberia'>Liberia</option>
			<option value='Libya'>Libya</option>
			<option value='Liechtenstein'>Liechtenstein</option>
			<option value='Lithuania'>Lithuania</option>
			<option value='Luxembourg'>Luxembourg</option>
			<option value='Macau'>Macau</option>
			<option value='Macedonia'>Macedonia</option>
			<option value='Madagascar'>Madagascar</option>
			<option value='Malawi'>Malawi</option>
			<option value='Malaysia'>Malaysia</option>
			<option value='Maldives'>Maldives</option>
			<option value='Mali'>Mali</option>
			<option value='Malta'>Malta</option>
			<option value='Marshall Islands'>Marshall Islands</option>
			<option value='Martinique'>Martinique</option>
			<option value='Mauritania'>Mauritania</option>
			<option value='Mauritius'>Mauritius</option>
			<option value='Mexico'>Mexico</option>
			<option value='Micronesia'>Micronesia</option>
			<option value='Moldova'>Moldova</option>
			<option value='Monaco'>Monaco</option>
			<option value='Mongolia'>Mongolia</option>
			<option value='Montenegro'>Montenegro</option>
			<option value='Montserrat'>Montserrat</option>
			<option value='Morocco'>Morocco</option>
			<option value='Mozambique'>Mozambique</option>
			<option value='Myanmar'>Myanmar</option>
			<option value='Namibia'>Namibia</option>
			<option value='Nauru'>Nauru</option>
			<option value='Nepal'>Nepal</option>
			<option value='Netherlands'>Netherlands</option>
			<option value='New Caledonia'>New Caledonia</option>
			<option value='New Zealand'>New Zealand</option>
			<option value='Nicaragua'>Nicaragua</option>
			<option value='Niger'>Niger</option>
			<option value='Nigeria'>Nigeria</option>
			<option value='Niue'>Niue</option>
			<option value='Norfolk Island'>Norfolk Island</option>
			<option value='North Korea'>North Korea</option>
			<option value='Northern Mariana Islands'>Northern Mariana Islands</option>
			<option value='Norway'>Norway</option>
			<option value='Oman'>Oman</option>
			<option value='Pakistan'>Pakistan</option>
			<option value='Palau'>Palau</option>
			<option value='Palestine'>Palestine</option>
			<option value='Panama'>Panama</option>
			<option value='Papua New Guinea'>Papua New Guinea</option>
			<option value='Paraguay'>Paraguay</option>
			<option value='Peru'>Peru</option>
			<option value='Philippines'>Philippines</option>
			<option value='Pitcairn Islands'>Pitcairn Islands</option>
			<option value='Poland'>Poland</option>
			<option value='Portugal'>Portugal</option>
			<option value='Puerto Rico'>Puerto Rico</option>
			<option value='Qatar'>Qatar</option>
			<option value='Romania'>Romania</option>
			<option value='Russia'>Russia</option>
			<option value='Rwanda'>Rwanda</option>
			<option value='Saint Helena'>Saint Helena</option>
			<option value='Saint Kitts and Nevis'>Saint Kitts and Nevis</option>
			<option value='Saint Lucia'>Saint Lucia</option>
			<option value='Saint Pierre and Miquelon'>Saint Pierre and Miquelon</option>
			<option value='Saint Vincent and the Grenadines'>Saint Vincent and the Grenadines</option>
			<option value='Samoa'>Samoa</option>
			<option value='San Marino'>San Marino</option>
			<option value='Saudi Arabia'>Saudi Arabia</option>
			<option value='Senegal'>Senegal</option>
			<option value='Serbia'>Serbia</option>
			<option value='Seychelles'>Seychelles</option>
			<option value='Sierra Leone'>Sierra Leone</option>
			<option value='Singapore'>Singapore</option>
			<option value='Sint Maarten'>Sint Maarten</option>
			<option value='Slovakia'>Slovakia</option>
			<option value='Slovenia'>Slovenia</option>
			<option value='Solomon Islands'>Solomon Islands</option>
			<option value='Somalia'>Somalia</option>
			<option value='South Africa'>South Africa</option>
			<option value='South Korea'>South Korea</option>
			<option value='South Sudan'>South Sudan</option>
			<option value='Spain'>Spain</option>
			<option value='Sri Lanka'>Sri Lanka</option>
			<option value='Sudan'>Sudan</option>
			<option value='Suriname'>Suriname</option>
			<option value='Svalbard and Jan Mayen'>Svalbard and Jan Mayen</option>
			<option value='Swaziland'>Swaziland</option>
			<option value='Sweden'>Sweden</option>
			<option value='Switzerland'>Switzerland</option>
			<option value='Syria'>Syria</option>
			<option value='Taiwan'>Taiwan</option>
			<option value='Tajikistan'>Tajikistan</option>
			<option value='Tanzania'>Tanzania</option>
			<option value='Thailand'>Thailand</option>
			<option value='Togo'>Togo</option>
			<option value='Tokelau'>Tokelau</option>
			<option value='Tonga'>Tonga</option>
			<option value='Trinidad and Tobago'>Trinidad and Tobago</option>
			<option value='Tunisia'>Tunisia</option>
			<option value='Turkey'>Turkey</option>
			<option value='Turkmenistan'>Turkmenistan</option>
			<option value='Turks and Caicos Islands'>Turks and Caicos Islands</option>
			<option value='Tuvalu'>Tuvalu</option>
			<option value='US Virgin Islands'>US Virgin Islands</option>
			<option value='USA'>USA</option>
			<option value='Uganda'>Uganda</option>
			<option value='Ukraine'>Ukraine</option>
			<option value='United Arab Emirates'>United Arab Emirates</option>
			<option value='United Kingdom'>United Kingdom</option>
			<option value='Uruguay'>Uruguay</option>
			<option value='Uzbekistan'>Uzbekistan</option>
			<option value='Vanuatu'>Vanuatu</option>
			<option value='Vatican'>Vatican</option>
			<option value='Venezuela'>Venezuela</option>
			<option value='Vietnam'>Vietnam</option>
			<option value='Wallis and Futuna'>Wallis and Futuna</option>
			<option value='Western Sahara'>Western Sahara</option>
			<option value='Yemen'>Yemen</option>
			<option value='Zambia'>Zambia</option>
			<option value='Zimbabwe'>Zimbabwe</option>
		</select>

		<label>Relationship</label>
		<select class="settings_relationship">
			<option class="Single">Single</option>
			<option class="<?php echo $user->relationship; ?>"><?php echo $user->relationship; ?></option>
			<option class="In a relationship">In a relationship</option>
			<option class="Engaged">Engaged</option>
			<option class="Married">Married</option>
			<option class="It's complicated">It's complicated</option>
			<option class="In an open relationship">In an open relationship</option>
			<option class="Seperated">Seperated</option>
			<option class="Divorced">Divorced</option>
		</select>
		
		<button class="settings_save"></button>
		<button class="settings_cancel">Cancel</button>
	</fieldset>
</div>

<script>
	current_script = "settings";
	current_css = "settings";

	loader.load("media/css/pages/settings.css", "css");
	loader.load("media/javascript/pages/settings.js", "javascript");
</script>
