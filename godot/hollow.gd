extends Node2D

const WILDLIFE := preload("res://art/wildlife.png")
const WORLD := Rect2(-192, 0, 864, 480)
var water :=  PackedVector2Array([
	Vector2(17,197),Vector2(43,177),Vector2(72,177),Vector2(87,157),Vector2(135,152),
	Vector2(146,134),Vector2(175,130),Vector2(194,106),Vector2(229,101),Vector2(251,117),
	Vector2(291,120),Vector2(305,135),Vector2(343,136),Vector2(350,153),Vector2(388,159),
	Vector2(406,180),Vector2(445,192),Vector2(449,216),Vector2(429,231),Vector2(430,252),
	Vector2(409,266),Vector2(402,288),Vector2(365,295),Vector2(349,319),Vector2(312,315),
	Vector2(291,335),Vector2(257,338),Vector2(225,321),Vector2(195,329),Vector2(181,309),
	Vector2(140,306),Vector2(124,290),Vector2(91,291),Vector2(82,267),Vector2(53,260),
	Vector2(57,241),Vector2(29,231),Vector2(38,217)
])
const ANCHORS := [Vector2(342,152),Vector2(388,169),Vector2(36,229),Vector2(138,184),
	Vector2(294,218),Vector2(179,249),Vector2(223,260)]
var wildlife: Array[Sprite2D] = []
var glints := PackedVector2Array()
var elapsed := 0.0
var last_tick := -1
@onready var scout: CharacterBody2D = $Scout
@onready var camera: Camera2D = $Camera

func _ready() -> void:
	var shore := StaticBody2D.new()
	add_child(shore)
	add_solid(shore, water)
	add_solid(shore, PackedVector2Array([Vector2(217,12),Vector2(241,12),Vector2(228,35),Vector2(231,49),Vector2(215,65),Vector2(243,94),Vector2(239,123),Vector2(178,123),Vector2(172,82),Vector2(197,59),Vector2(215,46)]))
	for shape: Rect2 in [Rect2(-210,0,23,480), Rect2(667,0,24,480), Rect2(-192,0,864,86), Rect2(-192,459,864,30),
			Rect2(428,365,28,12), Rect2(35,120,17,10), Rect2(99,120,17,10),
			Rect2(348,112,66,32), Rect2(403,141,31,19), Rect2(13,215,21,13),
			Rect2(3,306,28,12), Rect2(441,302,32,13), Rect2(-111,170,22,17)]:
		var corners := PackedVector2Array([shape.position,Vector2(shape.end.x,shape.position.y),shape.end,Vector2(shape.position.x,shape.end.y)])
		add_solid(shore, corners)
	var random := RandomNumberGenerator.new()
	random.seed = 8893
	for i in 280:
		var spot := Vector2(random.randi_range(20,445),random.randi_range(110,330))
		if Geometry2D.is_point_in_polygon(spot, water):
			glints.append(spot)
	for i in ANCHORS.size():
		var sprite := Sprite2D.new()
		sprite.texture = WILDLIFE
		sprite.hframes = 12
		sprite.vframes = 6
		sprite.centered = false
		sprite.offset = Vector2(-28,-64)
		sprite.position = ANCHORS[i]
		sprite.z_index = roundi(sprite.position.y)
		if i == 4:
			sprite.scale = Vector2.ONE * 0.58
		add_child(sprite)
		wildlife.append(sprite)
	scout.connect("arrow_released", _on_arrow_released)
	get_viewport().size_changed.connect(update_camera)
	update_camera()
	animate_wildlife(0.0)

func add_solid(body: StaticBody2D, points: PackedVector2Array) -> void:
	var collider := CollisionPolygon2D.new()
	collider.polygon = points
	body.add_child(collider)

func update_camera() -> void:
	var size := get_viewport_rect().size
	if size.x <= 0.0 or size.y <= 0.0:
		return
	var magnification := maxf(size.x/WORLD.size.x, size.y/WORLD.size.y)
	camera.zoom = Vector2.ONE * magnification
	var half := size / (2.0 * magnification)
	camera.position = scout.position.clamp(WORLD.position + half, WORLD.end - half).round()

func _process(delta: float) -> void:
	elapsed += delta
	update_camera()
	var tick := int(elapsed * 15.0)
	if tick != last_tick:
		last_tick = tick
		animate_wildlife(elapsed)
		queue_redraw()

func animate_wildlife(t: float) -> void:
	var rows := [0,1,2,3,3,4,5]
	var speeds := [1.8,1.8,1.0,7.0,7.0,2.0,2.0]
	for i in wildlife.size():
		var phase := 0.75 if i == 1 or i == 4 else 0.0
		wildlife[i].frame_coords = Vector2i(int((t + phase) * speeds[i] * 12.0 / TAU) % 12, rows[i])
	wildlife[3].position = (ANCHORS[3] + Vector2(sin(t*.66)*27,sin(t*1.15)*6)).round()
	wildlife[4].position = (ANCHORS[4] + Vector2(sin(t*.54+1.5)*25,cos(t)*7)).round()
	wildlife[5].position = (ANCHORS[5] + Vector2(sin(t*.24)*12,cos(t*.42)*4)).round()
	wildlife[6].position = (ANCHORS[6] + Vector2(cos(t*.23)*13,sin(t*.38)*5)).round()

func _draw() -> void:
	var t := elapsed
	for i in glints.size():
		if sin(t*1.4+i) > 0.2:
			draw_rect(Rect2(glints[i]+Vector2(roundf(sin(t+i)*2),0),Vector2(2+roundf(2*cos(t+i)),1)), Color("#65a8a0"))
	for i in 16:
		var x := 189 + i * 7 % 29
		var y := 84 + int(fmod(i*11+t*(16+i%4),33))
		draw_rect(Rect2(x,y,1,4+i%4),Color("#a6d6bf") if i%3 else Color("#dcf0d2"))
	for i in 29:
		var x := roundf(204+sin(i*.83+t*.7)*5+sin(i*1.93)*6)
		var y := roundf(132+i*1.65)
		var color := Color("#91c1ad") if i<7 else Color("#5a9e99") if i<18 else Color("#39838a")
		draw_rect(Rect2(x,y,3+roundf((1+sin(i*.64+t))*4),1),color)
	for wave: Vector4 in [Vector4(207,127,29,.55),Vector4(200,132,21,.58),Vector4(342,153,12,.42),
			Vector4(388,170,8,.45),Vector4(42,229,7,.43)]:
		var radius := wave.z*(.5+.5*fmod(t*wave.w,1.0))
		for arc: Vector2 in [Vector2(.12,1.3),Vector2(1.7,2.75),Vector2(3.2,4.0),Vector2(4.5,5.65)]:
			var prev := Vector2(wave.x+radius*cos(arc.x),wave.y+radius*.23*sin(arc.x)).round()
			for j in range(1,9):
				var a := lerpf(arc.x,arc.y,j/8.0)
				var next := Vector2(wave.x+radius*cos(a),wave.y+radius*.23*sin(a)).round()
				draw_line(prev,next, Color("#99c6b1"))
				prev = next
	for i in 4:
		var pt := Vector2(120+i*65+sin(t*1.6+i)*7,215+i%2*69+cos(t*1.4+i)*4).round()
		draw_line(pt+Vector2(-3,2),pt+Vector2(3,-2),Color("#825659"))
		draw_line(pt+Vector2(-3,-2-int(t*12)%2),pt+Vector2(4,1),Color("#d8e5ca"))
	for i in 22:
		if sin(t*1.6+i*2)>.56:
			draw_rect(Rect2(28+i*67%420+roundf(sin(t+i)*2),65+i*79%242+roundf(cos(t*.7+i)*3),1,1),Color("#e7d28c"))

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_F11:
			var full := get_window().mode == Window.MODE_FULLSCREEN
			get_window().mode = Window.MODE_WINDOWED if full else Window.MODE_FULLSCREEN
		elif event.keycode == KEY_ESCAPE:
			get_window().mode = Window.MODE_WINDOWED

func _on_arrow_released(origin: Vector2, facing: int, size_factor: float) -> void:
	var arrow := Flight.new()
	arrow.position = origin
	arrow.facing = facing
	arrow.scale = Vector2(facing*size_factor,size_factor)
	arrow.z_index = scout.z_index+1
	add_child(arrow)

class Flight extends Node2D:
	var age := 0.0
	var embedded := false
	var facing := 1

	func _physics_process(delta: float) -> void:
		age += delta
		if not embedded:
			var start := position.x
			position.x += facing*520.0*delta
			if absf(position.y-330.0)<17.0 and (start-443)*(position.x-443)<=0.0:
				position.x = 443.0
				embedded = true
		if age > 2.0 or not WORLD.has_point(position):
			queue_free()

	func _draw() -> void:
		draw_rect(Rect2(-37,0,36,2), Color("#695142"))
		draw_rect(Rect2(-36,0,34,1), Color("#ffe1a1"))
		draw_colored_polygon(PackedVector2Array([Vector2(-6,-3),Vector2.ZERO,Vector2(-6,3)]),Color("#dce6d6"))
		for i in 2:
			draw_line(Vector2(-39+i*3,-3),Vector2(-34+i*3,0),Color("#ca7059"))
			draw_line(Vector2(-39+i*3,2),Vector2(-34+i*3,0),Color("#edac81"))

