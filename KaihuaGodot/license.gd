extends SceneTree
func _initialize():
    var output=FileAccess.open("res://play/Godot LICENSE.txt",FileAccess.WRITE)
    print("Engine license ",Engine.get_license_text().substr(0,80), " / ",Engine.get_copyright_info().size())
    if output:
        output.store_line(Engine.get_license_text())
        output.store_line("Third-party components in Godot")
        for component in Engine.get_copyright_info():
            output.store_line(component.name)
            for part in component.parts:
                for author in part.copyright:output.store_line("Copyright (c) "+author)
                output.store_line("License: "+part.license+"\n")
        for license_name in Engine.get_license_info():output.store_line(license_name+"\n"+Engine.get_license_info()[license_name]+"\n")
        output.close()
    quit()
