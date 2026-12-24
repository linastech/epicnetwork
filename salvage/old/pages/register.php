<div class="register_left_column displayInline">
	
</div>

<div class="register_right_column displayInline">
	<h3>Create Account</h3>
	
	<fieldset>
		<label for="first_name">Name</label>
		<input type="text" name="first_name" class="register_first_name register_input" value="First" />
		<input type="text" name="last_name" class="register_last_name register_input" value="Last"/>
		<p class="regerror_username"></p>
		
		<label for="nickname">Username / Page name</label>
		<input type="text" name="nickname" class="register_nickname" value="Example: Epic Network" />
		<p class="regerror_nickname"></p>
		
		<label for="page_link">Page link</label>
		<div class="register_page_link_container" >
			<div class="register_page_link_example" >http://www.epicnnetwork.com/:</div>
			<input type="text" name="page_link" class="register_page_link" value=" " />
		</div>
		<p class="regerror_page_link"></p>
		
		<label for="email">Your email address</label>
		<input type="text" name="email" class="register_email" value="Example: epicnetwork@epicnetwork.com" />
		<p class="regerror_email"></p>

		<label for="password">Password</label>
		<input type="text" name="password" class="register_password" id="register_password" value="Choose a password" />
		<input type="text" name="password_repeat" class="register_password_repeat" id="register_password_repeat" value="Re-type password"/>
		<div class="reg_psw_strenght">
			Password strenght <div>Weak</div>
		</div>
		<p class="regerror_password"></p>

		<label>Gender</label>
		<div class="register_gender_male displayInline" id="male">
			Male
			<div class="register_bubble"></div>
		</div>
		<div class="register_gender_female displayInline" id="female">
			Female
			<div class="register_bubble"></div>
		</div>
		<p class="regerror_gender"></p>
		
		<label >Birth date</label>
		<select class="register_day" name="date_day">
			<?php for($i = 1; $i <= 31; $i++) echo '<option value="'.$i.'">'.$i.'</option>';?>
		</select>
				
		<select class="register_month" name="date_month">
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
		
		<select class="register_year" name="date_year">
			<?php for($i = date("Y"); $i >= 1940; $i--) echo '<option value="'.$i.'">'.$i.'</option>';?>
		</select>
		
		<div class="register_artwork_container">
			<label >Upload your artwork</label>
			
			<div class="register_artwork_pic">
				<img src="media/images/register/profile_picture.png">
			</div>
			<div class="register_artwork_column">
				
				<div class="register_select_file"></div>
				<p>Or choose one of these</p>
				
				<div class="register_artwork_pics">
					<?php echo $pictures;?>
				</div>
				
				<div class="register_refresh_pics">Generate more</div>
			</div>
		</div><br />
		
		<label>Location</label>
		<select class="register_location" name="country">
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
		<br /><br />
		
		<label >Robot or Human?</label>
		<div class="register_captcha">
			<img src="actions/captcha" alt="captcha"/>
			<input type="text" name="captcha" class="captcha" value="Enter the characters you see." />
			<div class="register_captcha_refresh"></div>
			<div class="register_captcha_sound"></div>
			<div class="register_captcha_help"></div>
		</div>
		<p class="regerror_captcha"></p>
		
		<input name="terms_of_use" type="checkbox" class="register_check_agreement" /><div class="register_terms">I agree to the <a href="">Terms of Use</a> and <a href="">Privacy Policy</a></div><br />
		<input name="get_updates" type="checkbox" class="register_check_newsletter" /><div class="register_terms">Get EpicNetwork news & updates by email!</div>
		
		<div class="register_submit_errors"></div>
		<div class="register_submit"></div>
	</fieldset>
</div>

<script>
	current_script = "register";
	current_css = "register";
	
	loader.load("media/css/pages/register.css", "css");
	loader.load("media/javascript/pages/register.js", "javascript");
</script>