<?php
class Router {
    private $routes = [];

    public function add($method, $route, $handler) {
        $this->routes[] = compact('method', 'route', 'handler');
    }

    public function dispatch($method, $uri) {
        foreach ($this->routes as $route) {
            // Support des paramètres dynamiques de type (:id)
            $pattern = preg_replace('#\(:([\w]+)\)#', '([^/]+)', $route['route']);
            $pattern = "#^" . $pattern . "$#";

            if ($route['method'] === $method && preg_match($pattern, $uri, $matches)) {
                array_shift($matches); // remove full match

                list($controllerName, $methodName) = explode('@', $route['handler']);
                require_once __DIR__ . "/../controllers/{$controllerName}.php";
                $controller = new $controllerName();
                return call_user_func_array([$controller, $methodName], $matches);
            }
        }

        http_response_code(404);
        echo json_encode(["error" => "Route non trouvée"]);
    }
}
