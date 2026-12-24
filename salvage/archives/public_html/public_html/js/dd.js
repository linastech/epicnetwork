function DropDown(el) {
        this.dd = el;
        this.placeholder = this.dd.children('span');
        this.opts = this.dd.find('ul.dropdown > li');
        this.val = '';
        this.index = -1;
        this.initEvents();
}
DropDown.prototype = {
        initEvents : function() {
                var obj = this;
 
                obj.dd.on('click', function(event){
                        $('.dropdown').toggleClass('active');
                        return false;
                });
 
                obj.opts.on('click',function(){
                        var opt = $(this);
                        console.log($(this).find('i').html());
                        obj.val = $(this).find('i').html();
                        obj.index = opt.index();
                        obj.placeholder.html(obj.val);
                });
        },
        getValue : function() {
                return this.val;
        },
        getIndex : function() {
                return this.index;
        }
}
 
$(function() {
 
        var dd = new DropDown( $('#dd_menu') );
 
        $(document).click(function() {
                // all dropdowns
                $('.dropdown').removeClass('active');
        });
 
});